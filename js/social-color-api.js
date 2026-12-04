(function (global) {
  'use strict';
  var BASE_URL = 'https://centro.juanfuent.es/api/social_color/';
  var USERNAME_FORMAT = /^[a-z0-9._]{1,30}$/;
  var TIMEOUT_MS = 15000;

  function normalize(username) {
    return String(username || '').replace(/^\s+|\s+$/g, '').replace(/^@/, '').toLowerCase();
  }

  function getProfile(username) {
    var name = normalize(username);
    if (!USERNAME_FORMAT.test(name)) {
      return Promise.reject({ code: 'invalid_username', status: 0 });
    }

    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      var done = false;
      function finish(error, data) {
        if (done) return;
        done = true;
        if (error) reject(error);
        else resolve(data);
      }
      xhr.open('GET', BASE_URL + encodeURIComponent(name), true);
      xhr.timeout = TIMEOUT_MS;
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.onload = function () {
        var body = null;
        try { body = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status === 200 && body && typeof body === 'object') finish(null, body);
        else finish({ code: (body && body.error) || 'unexpected_error', status: xhr.status });
      };
      xhr.onerror = function () { finish({ code: 'network_error', status: 0 }); };
      xhr.ontimeout = function () { finish({ code: 'timeout', status: 0 }); };
      xhr.send();
    });
  }

  global.SocialColorAPI = { getProfile: getProfile, normalize: normalize };
})(window);
