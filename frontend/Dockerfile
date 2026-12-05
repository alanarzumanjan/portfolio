FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . ./
ARG VITE_BACKEND_URL=/api
ARG VITE_TURNSTILE_SITE_KEY=
ARG VITE_GOATCOUNTER_URL=
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
ENV VITE_TURNSTILE_SITE_KEY=$VITE_TURNSTILE_SITE_KEY
ENV VITE_GOATCOUNTER_URL=$VITE_GOATCOUNTER_URL
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
