# Imaginea oficială MariaDB 11.4, cu o singură setare în plus pentru clientul din container.
# Construită automat de "docker compose up -d".
FROM mariadb:11.4

# La prima pornire, scriptul imaginii rulează clientul mariadb imediat după ce serverul
# și-a generat certificatul TLS. Clientul 11.4 verifică certificatul și uneori îl refuză
# („TLS/SSL error: certificate is not yet valid”): inițializarea se oprește, iar baza rămâne
# fără utilizatorul aplicației și fără schema.sql. Baza este locală (de dezvoltare), deci
# clientul din container nu mai verifică certificatul; serverul păstrează TLS.
COPY client.cnf /etc/mysql/conf.d/zz-client.cnf
RUN chmod 644 /etc/mysql/conf.d/zz-client.cnf
