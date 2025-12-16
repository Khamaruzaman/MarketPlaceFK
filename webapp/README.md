# Marketplace UI (AngularJS)

This is a simple AngularJS (1.x) front-end for a marketplace product management UI.

## Features
- List all products
- Add a product
- Edit a product
- Delete a product
- Simple search by name/brand

## Backend API
This UI expects a Spring Boot backend with these endpoints (defaults to http://localhost:8080):

- GET /products — get all products
- GET /products/{id} — get one product
- POST /products — add product (body: JSON product)
- PUT /products/{id} — update product (body: JSON product)
- DELETE /products/{id} — delete product

Product JSON example:

```json
{
  "id": 1,
  "name": "Widget",
  "description": "Nice widget",
  "brand": "Brand",
  "price": 99.99,
  "date": "2025-12-13T00:00:00.000Z",
  "category": "Gadgets",
  "available": true,
  "quantity": 10
}
```

## Backend CORS

To use this frontend with a backend on a different origin, enable CORS in your Spring Boot backend. A simple configuration in Spring Boot is to add a `WebMvcConfigurer` bean or use `@CrossOrigin` on controllers.

## Run locally

1. Install dev dependencies:

```bash
npm install
```

2. Start the static server:

```bash
npm start
```

3. Visit http://localhost:8081 in your browser.

## Notes
- The API base URL is in `app/services/productService.js` (change `baseUrl` var if you use a different path/port).
- Click a product name in the Products table to open a details modal with description and metadata.
- Use the "Clear" button to reset the form (clears the date now).
- The form supports an optional product image — the UI sends multipart/form-data when an image is selected containing:
  - `product` (application/json): JSON string of the product fields
  - `imageFile` (image/jpeg|image/png): the image file
- This is a minimal UI; for production-quality features, add paging, validation, user auth, and server-side CORS configuration where necessary.
