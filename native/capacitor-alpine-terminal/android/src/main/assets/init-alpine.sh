# Carsai Academy — script de arranque do terminal Alpine real (dentro do proot).
# Corre como o primeiro processo convidado (via /bin/sh); ao fim prepara o
# ambiente e passa a mão a um sh interactivo que lê do stdin ligado ao WebView.
# v1.0.0 — adaptado do init-alpine.sh do XCoder (carsaimz/xcoder), sem axs/bash
# (o busybox ash do minirootfs chega) e sem instalação automática de pacotes.

export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export HOME=/root
export TERM=xterm-256color
export SHELL=/bin/sh
export LANG=C.UTF-8

cd "$HOME" 2>/dev/null || cd /

# motd (só na primeira sessão)
MOTD="$HOME/.motd_shown"
if [ ! -e "$MOTD" ]; then
    cat <<'EOF'
Bem-vindo ao terminal Alpine Linux real do Laboratório Carsai Academy.

Sistema:   Alpine Linux (proot, sem root necessário)
Pacotes:   apk update && apk add <pacote>   (ex.: apk add python3 nodejs gcc)
Procurar:  apk search <termo>
Documentação da tua pasta:  cat /root/leiame.txt

Tudo corre isolado dentro da app — experimenta à vontade.
EOF
    touch "$MOTD"
fi

# DNS garantido (o instalador escreve-o; reforço barato)
if [ ! -s /etc/resolv.conf ]; then
    printf 'nameserver 1.1.1.1\nnameserver 8.8.8.8\n' > /etc/resolv.conf 2>/dev/null
fi

# linkerconfig vazio evita avisos de bind do Android
if [ ! -f /linkerconfig/ld.config.txt ]; then
    mkdir -p /linkerconfig 2>/dev/null && touch /linkerconfig/ld.config.txt 2>/dev/null
fi

export PS1="alpine:/\w$ "

# sessão: sh lê comandos do stdin (o UI do Laboratório faz o eco do input)
exec /bin/sh
