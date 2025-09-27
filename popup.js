document.addEventListener('DOMContentLoaded', () => {
    const pairsContainer = document.getElementById('pairs');
    const addPairButton = document.getElementById('addPair');
    const savePairsButton = document.getElementById('savePairs');
    const proSection = document.getElementById('proSection');
    const pairCountElement = document.getElementById('pairCount');
    const emptyState = document.getElementById('emptyState');
    const openSettingsButton = document.getElementById('openSettings');
  
    let maxPairs = 20; // Default for free version
  
    const loadPairs = () => {
      console.log('Loading pairs...');
      chrome.storage.sync.get(['wordUrlPairs', 'proSettings', 'hiddenPairsVisible', 'urlSafetyStatus'], (data) => {
        console.log('Storage data retrieved:', data);
        let pairs = data.wordUrlPairs || [];
        let hiddenPairsVisible = data.hiddenPairsVisible || false;
        let urlSafetyStatus = data.urlSafetyStatus || {};
        pairsContainer.innerHTML = '';
        
        console.log('All pairs:', pairs);
        console.log('Hidden pairs visible:', hiddenPairsVisible);
        
        let visiblePairs = pairs.filter(pair => !pair.hidden || hiddenPairsVisible);
        console.log('Visible pairs:', visiblePairs);
        
        if (visiblePairs.length === 0) {
          console.log('No visible pairs, showing empty state');
          emptyState.style.display = 'block';
          pairsContainer.style.display = 'none';
        } else {
          console.log('Showing pairs container');
          emptyState.style.display = 'none';
          pairsContainer.style.display = 'flex';
          
          pairs.forEach((pair, index) => {
            if (!pair.hidden || hiddenPairsVisible) {
              console.log('Adding pair to UI:', pair);
              addPairToUI(pair.word, pair.url, pair.incognito, pair.hidden, data.proSettings?.isPro, index, urlSafetyStatus);
            }
          });
        }
        
        updatePairCount(visiblePairs.length, data.proSettings?.isPro);
      });
    };
  
    const addPairToUI = (word, url, incognito, hidden, isPro, index, urlSafetyStatus) => {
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
        if (urlSafetyStatus[url] !== undefined) {
          updateIndicator(urlSafetyStatus[url], index);
        } else {
          checkUrlSafety(url, index);
        }
      }
    };
  
    const checkUrlSafety = (url, index) => {
      if (!url.match(/^https?:\/\//)) {
        url = 'https://' + url;
      }
  
      if (!isValidUrl(url)) {
        console.log('The URL is not valid.');
        return;
      }
  
      // Use basic safety check instead of external API
      const isSafe = checkUrlBasicSafety(url);
      updateIndicator(isSafe, index);
      saveUrlSafetyStatus(url, isSafe);
    };

    const checkUrlBasicSafety = (url) => {
      try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname.replace('www.', '');
        
        // List of known safe domains
        const safeDomains = [
          'google.com', 'gmail.com', 'youtube.com', 'github.com', 'stackoverflow.com',
          'microsoft.com', 'apple.com', 'amazon.com', 'facebook.com', 'twitter.com',
          'linkedin.com', 'reddit.com', 'wikipedia.org', 'mozilla.org'
        ];
        
        // Check if it's a known safe domain
        const isSafeDomain = safeDomains.some(safeDomain => 
          domain === safeDomain || domain.endsWith('.' + safeDomain)
        );
        
        if (isSafeDomain) {
          return true;
        }
        
        // Check for suspicious patterns
        const suspiciousPatterns = [
          /[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}/, // Raw IP addresses
          /[a-zA-Z0-9]+-[a-zA-Z0-9]+-[a-zA-Z0-9]+\.tk$/,    // Suspicious .tk domains
          /[a-zA-Z0-9]+-[a-zA-Z0-9]+-[a-zA-Z0-9]+\.ml$/     // Suspicious .ml domains
        ];
        
        const hasSuspiciousPattern = suspiciousPatterns.some(pattern => pattern.test(url));
        return !hasSuspiciousPattern; // Safe if no suspicious patterns
        
      } catch (error) {
        console.error('Error checking URL safety:', error);
        return true; // Default to safe
      }
    };
  
    const updateIndicator = (isSafe, index) => {
      let indicator = document.getElementById(`indicator-${index}`);
      let indicatorUnsafe = document.getElementById(`indicator-${index}-unsafe`);
      if (isSafe) {
        indicator.style.display = 'block';
        indicatorUnsafe.style.display = 'none';
      } else {
        indicator.style.display = 'none';
        indicatorUnsafe.style.display = 'block';
      }
    };
  
    const saveUrlSafetyStatus = (url, isSafe) => {
      chrome.storage.sync.get(['urlSafetyStatus'], (data) => {
        let urlSafetyStatus = data.urlSafetyStatus || {};
        urlSafetyStatus[url] = isSafe;
        chrome.storage.sync.set({ urlSafetyStatus }, () => {
          console.log(`Saved URL safety status for ${url}: ${isSafe}`);
        });
      });
    };
  
    addPairButton.addEventListener('click', () => {
      let currentPairs = document.querySelectorAll('.pair').length;
      chrome.storage.sync.get('proSettings', (data) => {
        if (data.proSettings && data.proSettings.isPro) {
          maxPairs = Infinity; // Unlimited pairs for pro version
        }
        if (currentPairs < maxPairs) {
          emptyState.style.display = 'none';
          pairsContainer.style.display = 'flex';
          addPairToUI('', '', false, false, data.proSettings?.isPro, currentPairs, {});
          updatePairCount(currentPairs + 1, data.proSettings?.isPro);
        } else {
          showNotification('Maximum pair limit reached. Unlock Pro for unlimited pairs.', 'warning');
        }
      });
    });
  
    const updatePairCount = (count, isPro) => {
      const maxText = isPro ? '∞' : maxPairs;
      pairCountElement.textContent = `${count}/${maxText} shortcuts`;
    };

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
        console.log('Pairs saved:', pairs);
        showNotification('Shortcuts saved successfully!');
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

    // Open settings page
    openSettingsButton.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
    });
  
    chrome.storage.sync.get('proSettings', (data) => {
      if (data.proSettings && data.proSettings.isPro) {
        proSection.style.display = 'block';
        maxPairs = Infinity; // Unlimited pairs for pro version
      }
      loadPairs();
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
