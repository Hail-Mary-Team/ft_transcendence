FROM nginx:alpine
RUN apk add --no-cache openssl \
 && openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/key.pem -out /etc/nginx/cert.pem \
    -subj "/CN=localhost"
COPY ./ngx_conf/frontend.conf /etc/nginx/conf.d/default.conf
COPY ./ngx_conf/backend.conf /etc/nginx/snippets/backend.conf
EXPOSE 443
