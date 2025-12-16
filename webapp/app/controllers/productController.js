(function () {
  "use strict";

  angular.module("marketplaceApp").controller("ProductController", [
    "productService",
    "$scope",
    function (productService, $scope) {
      var vm = this;

      vm.products = [];
      vm.selected = null;
      vm.search = "";

      vm.searchFilter = function (product) {
        if (!vm.search) return true;
        var s = (vm.search || "").toString().toLowerCase();
        if (!product) return true;
        var name = (product.name || "").toString().toLowerCase();
        var brand = (product.brand || "").toString().toLowerCase();
        return name.indexOf(s) !== -1 || brand.indexOf(s) !== -1;
      };

      vm.init = function () {
        vm.loadAll();
        vm.resetForm();
      };

      vm.loadAll = function () {
        productService.getAll().then(
          function (resp) {
            vm.products = resp.data;
          },
          function (err) {
            console.error("Failed to load products", err);
            vm.products = [];
          }
        );
      };

      vm.getProduct = function (id) {
        productService.getById(id).then(
          function (resp) {
            vm.selected = resp.data;
          },
          function (err) {
            console.error("Failed to get product", err);
          }
        );
      };

      vm.addProduct = function () {
        if (!vm.formValid()) return;
        var payload = angular.copy(vm.formModel);
        // Convert date into ISO format expected by backend
        payload.date = payload.date ? vm.toIsoString(payload.date) : null;
        // Ensure available is boolean
        payload.available = payload.available === true || payload.available === 'true';
        // Remove id if present when creating
        if (payload.id) delete payload.id;

        // If there's an image file, send multipart/form-data with product JSON and imageFile
        if (payload.imageFile) {
          var fd = new FormData();
          var p = angular.copy(payload);
          delete p.imageFile;
          fd.append('product', JSON.stringify(p));
          fd.append('imageFile', payload.imageFile);
          productService.create(fd).then(function(resp) {
            vm.loadAll();
            vm.resetForm();
          }, function(err) {
            console.error("Failed to create product", err);
          });
        } else {
          productService.create(payload).then(
            function (resp) {
              vm.loadAll();
              vm.resetForm();
            },
            function (err) {
              console.error("Failed to create product", err);
            }
          );
        }
      };

      vm.updateProduct = function () {
        if (!vm.formValid()) return;
        var payload = angular.copy(vm.formModel);
        // Convert date into ISO for backend
        payload.date = payload.date ? vm.toIsoString(payload.date) : null;
        // Ensure available is boolean
        payload.available = payload.available === true || payload.available === 'true';

        // If there's a new image file, send multipart form data
        if (payload.imageFile) {
          var fd = new FormData();
          var p = angular.copy(payload);
          delete p.imageFile;
          fd.append('product', JSON.stringify(p));
          fd.append('imageFile', payload.imageFile);
          productService.update(fd).then(function(resp) {
            vm.loadAll();
            vm.resetForm();
          }, function(err) {
            console.error("Failed to update product", err);
          });
        } else {
          productService.update(payload).then(
            function (resp) {
              vm.loadAll();
              vm.resetForm();
            },
            function (err) {
              console.error("Failed to update product", err);
            }
          );
        }
      };

      vm.deleteProduct = function (id) {
        if (!confirm("Delete product?")) return;
        productService.delete(id).then(
          function (resp) {
            vm.loadAll();
          },
          function (err) {
            console.error("Failed to delete product", err);
          }
        );
      };

      vm.selectToEdit = function (product) {
        vm.formModel = angular.copy(product);
        // Normalize the incoming date for use in input[type=date]
        vm.formModel.date = vm.formatDateValue(vm.formModel.date);
        // Ensure available is boolean
        vm.formModel.available = vm.formModel.available === true || vm.formModel.available === 'true';
        vm.isEditing = true;
      };

      vm.resetForm = function () {
        vm.formModel = {
          name: "",
          description: "",
          brand: "",
          price: 0,
          date: null,
          category: "",
          available: true,
          quantity: 1,
          imageFile: null,
          imagePreview: null
        };
        // Reset angular form state if available
        if ($scope.productForm) {
          $scope.productForm.$setPristine();
          $scope.productForm.$setUntouched();
        }
        vm.isEditing = false;
      };

      vm.formValid = function () {
        return vm.formModel.name && vm.formModel.price >= 0;
      };

      vm.formatDateValue = function (value) {
        if (!value) return null;
        // If value already a Date, return it
        if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
        // If it's a yyyy-mm-dd string, construct a Date object (avoid timezone shifts)
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          var parts = value.split('-');
          var d = new Date(parts[0], parseInt(parts[1], 10) - 1, parts[2]);
          return isNaN(d.getTime()) ? null : d;
        }
        // If the value is an ISO string (e.g., 2025-12-13T00:00:00.000Z), convert to Date
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
          var dd = new Date(value);
          return isNaN(dd.getTime()) ? null : dd;
        }
        // Otherwise try normal Date parsing
        var d = new Date(value);
        return isNaN(d.getTime()) ? null : d;
      };

      // Watch for file selection to generate preview
      $scope.$watch(function() { return vm.formModel && vm.formModel.imageFile; }, function(newFile) {
        if (!newFile) {
          if (vm.formModel) vm.formModel.imagePreview = null;
          return;
        }
        var reader = new FileReader();
        reader.onload = function(e) {
          $scope.$apply(function() {
            vm.formModel.imagePreview = e.target.result;
          });
        };
        reader.readAsDataURL(newFile);
      });

      vm.toIsoString = function(value) {
        if (!value) return null;
        // If it's already an ISO timestamp, return as-is
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
          return value;
        }
        var d;
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          d = new Date(value + 'T00:00:00');
        } else {
          d = new Date(value);
        }
        if (isNaN(d.getTime())) return null;
        return d.toISOString();
      };

      vm.cancelEdit = function () {
        vm.resetForm();
      };

      vm.closeDetails = function () {
        vm.selected = null;
      };

      vm.init();
    },
  ]);
})();
