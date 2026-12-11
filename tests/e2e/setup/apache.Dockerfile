# Apache with HTTPS and PHP-FPM proxy, for the E2E tests.
FROM httpd:2.4

ARG SITE_HOSTNAME=wordpress.localhost
ARG SITE_PORT=8443

RUN openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=${SITE_HOSTNAME}" -addext "subjectAltName=DNS:${SITE_HOSTNAME}" \
    -keyout /usr/local/apache2/conf/server.key \
    -out /usr/local/apache2/conf/server.crt 2> /dev/null

COPY apache.conf /usr/local/apache2/conf/extra/wordpress-e2e.conf

RUN sed -i \
    -e 's/^#\(LoadModule socache_shmcb_module\)/\1/' \
    -e 's/^#\(LoadModule ssl_module\)/\1/' \
    -e 's/^#\(LoadModule proxy_module\)/\1/' \
    -e 's/^#\(LoadModule proxy_fcgi_module\)/\1/' \
    -e 's/^#\(LoadModule rewrite_module\)/\1/' \
    /usr/local/apache2/conf/httpd.conf \
    && sed -i \
    -e "s/__SITE_HOSTNAME__/${SITE_HOSTNAME}/g" \
    -e "s/__SITE_PORT__/${SITE_PORT}/g" \
    /usr/local/apache2/conf/extra/wordpress-e2e.conf \
    && printf '\nInclude conf/extra/wordpress-e2e.conf\n' >> /usr/local/apache2/conf/httpd.conf
