(function () {
  function safePhotoUrl(value) {
    try {
      var url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (error) {
      return '';
    }
  }

  window.nsPropertyPhotos = function (property) {
    property = property || {};
    var images = Array.isArray(property.images) ? property.images.map(function (image) {
      return typeof image === 'string' ? image : (image && image.url) || '';
    }).map(safePhotoUrl).filter(Boolean) : [];
    if (!images.length && property.image) {
      var cover = safePhotoUrl(property.image);
      if (cover) images.push(cover);
    }
    return images;
  };

  window.nsBindPropertyGalleries = function (container, properties) {
    container.querySelectorAll('.gallery-control').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        var propertyIndex = Number(button.dataset.galleryIndex);
        var images = window.nsPropertyPhotos(properties[propertyIndex]);
        if (images.length < 2) return;
        var stage = button.closest('.property-image');
        var current = Number(stage.dataset.galleryPosition || 0);
        var direction = Number(button.dataset.galleryDirection);
        var next = (current + direction + images.length) % images.length;
        stage.dataset.galleryPosition = next;
        stage.style.backgroundImage = 'url(' + JSON.stringify(images[next]) + ')';
        var counter = stage.querySelector('.gallery-count');
        if (counter) counter.textContent = (next + 1) + ' / ' + images.length;
      });
    });
  };

  var config = window.NS_FIREBASE_CONFIG || {};
  var configured = ['apiKey', 'authDomain', 'projectId', 'appId'].every(function (key) {
    return typeof config[key] === 'string' && config[key].trim() && !config[key].includes('YOUR_');
  });

  function loadLocalProperties() {
    return fetch('data/properties.json').then(function (response) {
      if (!response.ok) throw new Error('Unable to load data/properties.json (' + response.status + ').');
      return response.json();
    });
  }

  if (configured && window.firebase) {
    try {
      if (!firebase.apps.length) firebase.initializeApp(config);
      window.nsPropertyStore = {
        load: function () {
          return firebase.firestore().collection('properties').get().then(function (snapshot) {
            if (snapshot.empty) return loadLocalProperties();
            return snapshot.docs.map(function (doc) {
              return Object.assign({ id: doc.id }, doc.data());
            });
          }).catch(function (error) {
            console.error('Firebase property load failed; using local listings:', error);
            return loadLocalProperties();
          });
        }
      };
      return;
    } catch (error) {
      console.error('Firebase could not be initialized; using local listings:', error);
    }
  }

  window.nsPropertyStore = { load: loadLocalProperties };
})();
