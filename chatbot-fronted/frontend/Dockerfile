# ---------- 1) Construcción (genera los archivos estáticos) ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Create React App "hornea" estas URLs al construir: deben llegar como build args.
ARG REACT_APP_CHAT_URL
ARG REACT_APP_API_URL
ARG REACT_APP_FACE_URL
ARG REACT_APP_VOICE_URL
ARG REACT_APP_NEWS_URL
ENV REACT_APP_CHAT_URL=$REACT_APP_CHAT_URL \
    REACT_APP_API_URL=$REACT_APP_API_URL \
    REACT_APP_FACE_URL=$REACT_APP_FACE_URL \
    REACT_APP_VOICE_URL=$REACT_APP_VOICE_URL \
    REACT_APP_NEWS_URL=$REACT_APP_NEWS_URL
RUN CI=false npm run build

# ---------- 2) Servidor web (solo archivos estáticos) ----------
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]