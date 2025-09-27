document.addEventListener('DOMContentLoaded', () => {
    const proCodeInput = document.getElementById('proCode');
    const verifyProCodeButton = document.getElementById('verifyProCode');
    const unlockSection = document.getElementById('unlockSection');
    const proFeatures = document.getElementById('proFeatures');
    const pinCodeInput = document.getElementById('pinCode');
    const deleteCodeInput = document.getElementById('deleteCode');
    const saveSecuritySettingsButton = document.getElementById('saveSecuritySettings');
    const toggleHiddenButton = document.getElementById('toggleHidden');
    const deleteHiddenButton = document.getElementById('deleteHidden');
    const pairsContainer = document.getElementById('pairs');
    const addPairButton = document.getElementById('addPair');
    const savePairsButton = document.getElementById('savePairs');
    const pairCountElement = document.getElementById('pairCount');
    const emptyState = document.getElementById('emptyState');

    let maxPairs = 20; // Default for free version

    const showNotification = (message, type = 'success') => {
      const notification = document.getElementById('notification');
      const notificationText = notification.querySelector('.notification-text');
      
      notification.className = `notification ${type}`;
      notificationText.textContent = message;
      notification.style.display = 'block';
      
      setTimeout(() => {
        notification.style.display = 'none';
      }, 3000);
    };

    const updatePairCount = (count) => {
      pairCountElement.textContent = `${count} shortcuts`;
    };

    verifyProCodeButton.addEventListener('click', async () => {
      const proCode = proCodeInput.value.trim();
      
      if (!proCode) {
        showNotification('Please enter a Pro unlock code', 'error');
        return;
      }
      
      verifyProCodeButton.classList.add('loading');
      verifyProCodeButton.disabled = true;
      
      try {
        if (await validateProCode(proCode)) {
          chrome.storage.sync.set({ proSettings: { isPro: true, proCode } }, () => {
            showNotification('Pro features unlocked successfully!', 'success');
            unlockSection.style.display = 'none';
            proFeatures.style.display = 'block';
            maxPairs = Infinity;
            loadPairs();
          });
        } else {
          showNotification('Invalid unlock code. Please try again.', 'error');
          proCodeInput.classList.add('error');
          setTimeout(() => proCodeInput.classList.remove('error'), 3000);
        }
      } catch (error) {
        showNotification('Error validating code. Please try again.', 'error');
      } finally {
        verifyProCodeButton.classList.remove('loading');
        verifyProCodeButton.disabled = false;
      }
    });

    const validateProCode = async (code) => {
      // First try the old hardcoded validation for backward compatibility
      const targetString = "Thank you for donating!";
      const targetHash = await sha256(targetString);

      let numericHash = '';
      for (let i = 0; i < targetHash.length; i++) {
          numericHash += targetHash.charCodeAt(i);
      }
      numericHash = numericHash.substring(0, 99);

      // Check if it's the old hardcoded code
      if (code === numericHash) {
        return true;
      }

      // If not old code, validate against server API
      try {
        console.log('🔍 Validating code with server:', code.substring(0, 10) + '...');
        const response = await fetch('https://urshorter.com/api/validate-pro', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code: code
          })
        });

        console.log('📊 Server response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Server validation failed:', response.status, errorText);
          return false;
        }

        const result = await response.json();
        console.log('✅ Server response:', result);
        return result.valid === true;
      } catch (error) {
        console.error('Error validating with server:', error);
        // Fallback: if server is unreachable, accept 64-character hex codes
        return /^[a-f0-9]{64}$/i.test(code);
      }
    };

    async function sha256(message) {
      const msgBuffer = new TextEncoder().encode(message);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    saveSecuritySettingsButton.addEventListener('click', () => {
      const pinCode = pinCodeInput.value.trim();
      const deleteCode = deleteCodeInput.value.trim();

      if (pinCode.length !== 6 || !/^\d{6}$/.test(pinCode)) {
        showNotification('PIN must be exactly 6 digits', 'error');
        pinCodeInput.classList.add('error');
        setTimeout(() => pinCodeInput.classList.remove('error'), 3000);
        return;
      }
      
      if (deleteCode.length !== 7 || !/^\d{7}$/.test(deleteCode)) {
        showNotification('Delete code must be exactly 7 digits', 'error');
        deleteCodeInput.classList.add('error');
        setTimeout(() => deleteCodeInput.classList.remove('error'), 3000);
        return;
      }
      
      chrome.storage.sync.set({ securitySettings: { pinCode, deleteCode } }, () => {
        showNotification('Security settings saved successfully!');
        pinCodeInput.classList.add('success');
        deleteCodeInput.classList.add('success');
        setTimeout(() => {
          pinCodeInput.classList.remove('success');
          deleteCodeInput.classList.remove('success');
        }, 2000);
      });
    });

    toggleHiddenButton.addEventListener('click', () => {
      chrome.storage.sync.get('securitySettings', (data) => {
        if (!data.securitySettings || !data.securitySettings.pinCode) {
          showNotification('Please set up security settings first', 'warning');
          return;
        }
        
        let visibilityCode = prompt('Enter 6-digit PIN to toggle hidden pairs:');
        
        if (!visibilityCode) return;
        
        if (data.securitySettings.pinCode === visibilityCode.trim()) {
          chrome.storage.sync.get('hiddenPairsVisible', (data) => {
            const isVisible = !data.hiddenPairsVisible;
            chrome.storage.sync.set({ hiddenPairsVisible: isVisible }, () => {
              showNotification(`Hidden pairs are now ${isVisible ? 'visible' : 'hidden'}`);
              loadPairs();
            });
          });
        } else {
          showNotification('Invalid PIN code', 'error');
        }
      });
    });

    deleteHiddenButton.addEventListener('click', () => {
      chrome.storage.sync.get('securitySettings', (data) => {
        if (!data.securitySettings || !data.securitySettings.deleteCode) {
          showNotification('Please set up security settings first', 'warning');
          return;
        }
        
        if (!confirm('Are you sure you want to permanently delete ALL hidden pairs? This cannot be undone.')) {
          return;
        }
        
        let deleteCode = prompt('Enter 7-digit delete code to confirm deletion:');
        
        if (!deleteCode) return;
        
        if (data.securitySettings.deleteCode === deleteCode.trim()) {
          chrome.storage.sync.get('wordUrlPairs', (data) => {
            const pairs = data.wordUrlPairs || [];
            const hiddenCount = pairs.filter(pair => pair.hidden).length;
            const filteredPairs = pairs.filter(pair => !pair.hidden);
            
            chrome.storage.sync.set({ wordUrlPairs: filteredPairs }, () => {
              showNotification(`${hiddenCount} hidden pairs deleted successfully`);
              loadPairs();
            });
          });
        } else {
          showNotification('Invalid delete code', 'error');
        }
      });
    });

    addPairButton.addEventListener('click', () => {
      let currentPairs = document.querySelectorAll('.pair').length;
      if (currentPairs < maxPairs) {
        chrome.storage.sync.get('proSettings', (data) => {
          emptyState.style.display = 'none';
          pairsContainer.style.display = 'flex';
          addPairToUI('', '', false, false, data.proSettings?.isPro, currentPairs);
          updatePairCount(currentPairs + 1);
        });
      } else {
        showNotification('Maximum pair limit reached. Unlock Pro for unlimited pairs.', 'warning');
      }
    });
  
    savePairsButton.addEventListener('click', () => {
      let pairs = [];
      let hasErrors = false;
      
      document.querySelectorAll('.pair').forEach(pair => {
        const inputs = pair.querySelectorAll('input[type="text"]');
        let word = inputs[0].value.trim();
        let url = inputs[1].value.trim();
        let incognito = pair.querySelector('.incognito-checkbox').checked;
        let hidden = pair.querySelector('.hidden-checkbox')?.checked || false;
        
        if (word && url) {
          if (!url.match(/^https?:\/\//)) {
            url = 'https://' + url;
          }
          
          if (!isValidUrl(url)) {
            hasErrors = true;
            showNotification(`Invalid URL: ${url}`, 'error');
            return;
          }
          
          pairs.push({ word, url, incognito, hidden });
        }
      });
      
      if (hasErrors) return;
      
      chrome.storage.sync.set({ wordUrlPairs: pairs }, () => {
        showNotification('All shortcuts saved successfully!');
        loadPairs();
      });
    });
  
    pairsContainer.addEventListener('click', (event) => {
      if (event.target.classList.contains('delete-icon')) {
        if (confirm('Are you sure you want to delete this shortcut?')) {
          let index = event.target.getAttribute('data-index');
          chrome.storage.sync.get('wordUrlPairs', (data) => {
            let pairs = data.wordUrlPairs || [];
            pairs.splice(index, 1);
            chrome.storage.sync.set({ wordUrlPairs: pairs }, () => {
              showNotification('Shortcut deleted successfully!');
              loadPairs();
            });
          });
        }
      }
    });
  
    const loadPairs = () => {
      chrome.storage.sync.get(['wordUrlPairs', 'hiddenPairsVisible'], (data) => {
        let pairs = data.wordUrlPairs || [];
        pairsContainer.innerHTML = '';
        
        let visiblePairs = pairs.filter(pair => !pair.hidden || data.hiddenPairsVisible);
        
        if (visiblePairs.length === 0) {
          emptyState.style.display = 'block';
          pairsContainer.style.display = 'none';
        } else {
          emptyState.style.display = 'none';
          pairsContainer.style.display = 'flex';
          
          pairs.forEach((pair, index) => {
            if (!pair.hidden || data.hiddenPairsVisible) {
              addPairToUI(pair.word, pair.url, pair.incognito, pair.hidden, true, index);
            }
          });
        }
        
        updatePairCount(visiblePairs.length);
      });
    };
  
    const addPairToUI = (word, url, incognito, hidden, isPro, index) => {
      let pairDiv = document.createElement('div');
      pairDiv.classList.add('pair');
      if (!word && !url) {
        pairDiv.classList.add('new-pair');
      }
      
      pairDiv.innerHTML = `
        <div class="pair-inputs">
          <div class="input-group">
            <label class="input-label">Shortcut Word</label>
            <input type="text" placeholder="e.g., gmail, docs, github" value="${word || ''}" />
          </div>
          <div class="input-group">
            <label class="input-label">Target URL</label>
            <input type="text" placeholder="e.g., https://gmail.com" value="${url || ''}" />
          </div>
        </div>
        <div class="pair-options">
          <div class="checkbox-group">
            <label class="checkbox-wrapper">
              <input type="checkbox" class="incognito-checkbox" ${incognito ? 'checked' : ''} />
              🔒 Incognito Mode
            </label>
            ${isPro ? `<label class="checkbox-wrapper">
              <input type="checkbox" class="hidden-checkbox" ${hidden ? 'checked' : ''} />
              👁️ Hidden Pair
            </label>` : ''}
          </div>
          <div class="pair-actions">
            <div class="indicator safe" id="indicator-${index}" style="display:none;" title="URL is safe">✓</div>
            <div class="indicator unsafe" id="indicator-${index}-unsafe" style="display:none;" title="URL may be unsafe">⚠</div>
            <img src="images/trash.png" class="delete-icon" data-index="${index}" title="Delete this shortcut" />
          </div>
        </div>
      `;
      
      pairsContainer.appendChild(pairDiv);
      
      if (url) {
        checkUrlSafety(url, index);
      }
    };
  
    const checkUrlSafety = (url, index) => {
      const apiKey = '6601849294fd742ce8bda3fdbc7909e74bca8b7f';
      const apivoidApiUrl = `https://endpoint.apivoid.com/urlrep/v1/pay-as-you-go/?key=${apiKey}&url=${encodeURIComponent(url)}`;
  
      fetch(apivoidApiUrl)
        .then(response => response.json())
        .then(data => {
          let indicator = document.getElementById(`indicator-${index}`);
          let indicatorUnsafe = document.getElementById(`indicator-${index}-unsafe`);
          if (data && data.error === 0 && data.data.report.detections > 0) {
            indicatorUnsafe.style.display = 'block';
          } else {
            indicator.style.display = 'block';
          }
        })
        .catch(error => {
          console.error('Error:', error);
        });
    };
  
    chrome.storage.sync.get('proSettings', (data) => {
      if (data.proSettings && data.proSettings.isPro) {
        unlockSection.style.display = 'none';
        proFeatures.style.display = 'block';
        maxPairs = Infinity; // Unlimited pairs for pro version
        loadPairs();
      }
    });
  });
  
  function isValidUrl(url) {
    const pattern = new RegExp('^(https?:\\/\\/)?'+ // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.?)+[a-z]{2,}|'+ // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))'+ // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*'+ // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?'+ // query string
      '(\\#[-a-z\\d_]*)?$','i'); // fragment locator
    return !!pattern.test(url);
  }
  