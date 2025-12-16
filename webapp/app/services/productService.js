(function () {
  "use strict";

  angular.module("marketplaceApp").service("productService", [
    "$http",
    function ($http) {
      var baseUrl = "http://localhost:8080/api/products"; // Adjust if your backend uses a different path/port

      this.getAll = function () {
        return $http.get(baseUrl);
      };

      this.getById = function (id) {
        return $http.get(baseUrl + "/" + id);
      };

      this.create = function (product) {
        if (product instanceof FormData) {
          return $http.post(baseUrl, product, {
            transformRequest: angular.identity,
            headers: { 'Content-Type': undefined }
          });
        }
        return $http.post(baseUrl, product);
      };

      this.update = function (product) {
        if (product instanceof FormData) {
          // attempt to get id from the form data product field
          try {
            var productJson = product.get('product');
            var id = productJson ? JSON.parse(productJson).id : null;
            var url = id ? baseUrl + '/' + id : baseUrl;
            return $http.put(url, product, {
              transformRequest: angular.identity,
              headers: { 'Content-Type': undefined }
            });
          } catch (e) {
            return $http.put(baseUrl, product, {
              transformRequest: angular.identity,
              headers: { 'Content-Type': undefined }
            });
          }
        }
        return $http.put(baseUrl + '/' + product.id, product);
      };

      this.delete = function (id) {
        return $http.delete(baseUrl + "/" + id);
      };
    },
  ]);
})();
