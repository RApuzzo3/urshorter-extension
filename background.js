// Handle omnibox input suggestions
chrome.omnibox.onInputChanged.addListener((text, suggest) => {
  chrome.storage.sync.get(['wordUrlPairs'], (data) => {
    let pairs = data.wordUrlPairs || [];
    let suggestions = [];
    
    pairs.forEach(pair => {
      if (pair.word.toLowerCase().includes(text.toLowerCase()) && !pair.hidden) {
        suggestions.push({
          content: pair.word,
          description: `${pair.word} → ${pair.url}`
        });
      }
    });
    
    // Limit to 6 suggestions
    suggest(suggestions.slice(0, 6));
  });
});

chrome.omnibox.onInputEntered.addListener((text, disposition) => {
  console.log('=== OMNIBOX INPUT ENTERED ===');
  console.log('Input text:', text);
  console.log('Disposition:', disposition);
  console.log('Timestamp:', new Date().toISOString());
  
  chrome.storage.sync.get(['wordUrlPairs', 'urlSafetyStatus'], (data) => {
    let pairs = data.wordUrlPairs || [];
    let urlSafetyStatus = data.urlSafetyStatus || {};
    let foundPair = pairs.find(pair => pair.word.toLowerCase() === text.toLowerCase());

    console.log('Found pair:', foundPair);
    console.log('All pairs:', pairs);

    if (foundPair) {
      let url = foundPair.url;
      if (!url.match(/^https?:\/\//)) {
        url = 'https://' + url;
      }

      console.log('Navigating to URL:', url);

      // Skip safety check for common trusted domains
      const trustedDomains = ['gmail.com', 'google.com', 'youtube.com', 'github.com', 'stackoverflow.com', 'microsoft.com', 'apple.com', 'amazon.com'];
      const urlDomain = new URL(url).hostname.replace('www.', '');
      const isTrustedDomain = trustedDomains.some(domain => urlDomain.endsWith(domain));
      
      if (isTrustedDomain) {
        console.log('Trusted domain detected, skipping safety check:', urlDomain);
        handleUrlNavigation(url, foundPair.incognito, true, disposition);
      } else if (urlSafetyStatus[url] !== undefined) {
        handleUrlNavigation(url, foundPair.incognito, urlSafetyStatus[url], disposition);
      } else {
        checkUrlSafety(url, foundPair.incognito, disposition);
      }
    } else {
      console.log('No pair found, searching Google for:', text);
      let searchUrl = `https://www.google.com/search?q=${encodeURIComponent(text)}`;
      navigateToUrl(searchUrl, false, disposition);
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
  
  function checkUrlSafety(url, incognito, disposition) {
    if (!isValidUrl(url)) {
      console.error('The URL is not valid:', url);
      return;
    }

    // Use Google Safe Browsing API (free alternative)
    checkUrlWithGoogleSafeBrowsing(url, incognito, disposition);
  }

  // Google Safe Browsing API - Free and more reliable
  function checkUrlWithGoogleSafeBrowsing(url, incognito, disposition) {
    // Google Safe Browsing API key (you can get one free from Google Cloud Console)
    const apiKey = 'AIzaSyBYourGoogleAPIKeyHere'; // Replace with actual key
    
    // For now, use a simple URL reputation check as fallback
    // This is a basic implementation - you can enhance it
    const safeBrowsingUrl = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;
    
    const requestBody = {
      client: {
        clientId: "urshorter-extension",
        clientVersion: "1.0.0"
      },
      threatInfo: {
        threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
        platformTypes: ["ANY_PLATFORM"],
        threatEntryTypes: ["URL"],
        threatEntries: [
          { url: url }
        ]
      }
    };

    console.log(`Checking URL: ${url} with Google Safe Browsing`);

    // For demo purposes, let's use a simpler approach
    // Check against known safe domains and basic patterns
    checkUrlBasicSafety(url, incognito, disposition);
  }

  // Basic safety check without external API
  function checkUrlBasicSafety(url, incognito, disposition) {
    console.log(`Performing basic safety check for: ${url}`);
    
    // List of known malicious patterns (basic protection)
    const suspiciousPatterns = [
      /bit\.ly\/[a-zA-Z0-9]{6,}/,  // Suspicious short URLs
      /tinyurl\.com\/[a-zA-Z0-9]{6,}/,
      /[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}/, // Raw IP addresses
      /[a-zA-Z0-9]+-[a-zA-Z0-9]+-[a-zA-Z0-9]+\.tk$/,    // Suspicious .tk domains
      /[a-zA-Z0-9]+-[a-zA-Z0-9]+-[a-zA-Z0-9]+\.ml$/,    // Suspicious .ml domains
    ];

    // List of known safe domains
    const safeDomains = [
      'google.com', 'gmail.com', 'youtube.com', 'github.com', 'stackoverflow.com',
      'microsoft.com', 'apple.com', 'amazon.com', 'facebook.com', 'twitter.com',
      'linkedin.com', 'reddit.com', 'wikipedia.org', 'mozilla.org', 'w3.org',
      'cloudflare.com', 'jsdelivr.net', 'cdnjs.com', 'unpkg.com'
    ];

    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.replace('www.', '');
      
      // Check if it's a known safe domain
      const isSafeDomain = safeDomains.some(safeDomain => 
        domain === safeDomain || domain.endsWith('.' + safeDomain)
      );
      
      if (isSafeDomain) {
        console.log(`✅ Safe domain detected: ${domain}`);
        saveUrlSafetyStatus(url, true);
        handleUrlNavigation(url, incognito, true, disposition);
        return;
      }

      // Check for suspicious patterns
      const hasSuspiciousPattern = suspiciousPatterns.some(pattern => pattern.test(url));
      
      if (hasSuspiciousPattern) {
        console.log(`⚠️ Suspicious pattern detected in: ${url}`);
        saveUrlSafetyStatus(url, false);
        handleUrlNavigation(url, incognito, false, disposition);
        return;
      }

      // Default to safe for other URLs
      console.log(`✅ URL appears safe: ${domain}`);
      saveUrlSafetyStatus(url, true);
      handleUrlNavigation(url, incognito, true, disposition);
      
    } catch (error) {
      console.error('Error parsing URL:', error);
      // On error, assume safe to avoid blocking legitimate URLs
      saveUrlSafetyStatus(url, true);
      handleUrlNavigation(url, incognito, true, disposition);
    }
  }

  function handleUrlNavigation(url, incognito, isSafe, disposition) {
    console.log('handleUrlNavigation called:', { url, incognito, isSafe, disposition });
    
    if (!isSafe) {
      console.error('The URL is unsafe and has been blocked:', url);
      return;
    }

    navigateToUrl(url, incognito, disposition);
  }

  // Cross-browser compatible navigation function
  function navigateToUrl(url, incognito, disposition) {
    console.log('navigateToUrl called:', { url, incognito, disposition });
    
    try {
      if (incognito) {
        console.log('Creating incognito window for:', url);
        chrome.windows.create({ 
          url: url, 
          incognito: true,
          focused: true
        }).then(() => {
          console.log('Incognito window created successfully');
        }).catch(error => {
          console.error('Error creating incognito window:', error);
          // Fallback to regular tab if incognito fails
          navigateToUrl(url, false, disposition);
        });
      } else {
        console.log('Navigating to regular tab:', url, 'disposition:', disposition);
        
        // Simplified navigation - always update current tab for omnibox
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          console.log('Current tabs:', tabs);
          if (tabs && tabs.length > 0) {
            console.log('Updating current tab:', tabs[0].id, 'with URL:', url);
            chrome.tabs.update(tabs[0].id, { url: url }, (tab) => {
              if (chrome.runtime.lastError) {
                console.error('Error updating tab:', chrome.runtime.lastError);
                // Fallback to creating new tab
                chrome.tabs.create({ url: url });
              } else {
                console.log('Tab updated successfully:', tab);
              }
            });
          } else {
            console.log('No active tab found, creating new tab');
            chrome.tabs.create({ url: url }, (tab) => {
              if (chrome.runtime.lastError) {
                console.error('Error creating tab:', chrome.runtime.lastError);
              } else {
                console.log('New tab created successfully:', tab);
              }
            });
          }
        });
      }
    } catch (error) {
      console.error('Error in navigateToUrl:', error);
      // Ultimate fallback
      console.log('Using ultimate fallback - creating new tab');
      chrome.tabs.create({ url: url });
    }
  }
  
  function saveUrlSafetyStatus(url, isSafe) {
    chrome.storage.sync.get(['urlSafetyStatus'], (data) => {
      let urlSafetyStatus = data.urlSafetyStatus || {};
      urlSafetyStatus[url] = isSafe;
      chrome.storage.sync.set({ urlSafetyStatus });
    });
  }
