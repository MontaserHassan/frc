# Copy this into the frontend repo's root once it exists.
# Keep ONE of the two COPY lines in the runtime stage below (React or Angular),
# comment out the other, depending on which framework this repo actually is.

# ---- build ----
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- runtime ----
FROM nginx:alpine AS runtime

# React — Vite outputs to dist/, Create React App outputs to build/ (swap if using CRA)
COPY --from=builder /app/dist /usr/share/nginx/html

# Angular — comment out the React line above and uncomment this one instead.
# Replace <project-name> with the name in angular.json ("projects" key); drop
# the trailing "/browser" if this is Angular 16 or older.
# COPY --from=builder /app/dist/<project-name>/browser /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
