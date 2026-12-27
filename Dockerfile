# The static site needs only a non-root web server and the offline page.
FROM ghcr.io/nginx/nginx-unprivileged:stable-alpine@sha256:b21a4fb0c5ab736b3f6f6f268d1b99880a1e5b3d45bab58791280ec317aaa25d
LABEL org.opencontainers.image.title="Whitewatch" \
      org.opencontainers.image.description="A five-lane castle defence game in English and Simplified Chinese." \
      org.opencontainers.image.source="https://github.com/Texasforever48/Whitewatch"
COPY index.html /usr/share/nginx/html/index.html
EXPOSE 8080
