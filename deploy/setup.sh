#!/usr/bin/env bash
# Javohir bot — Ubuntu 22.04/24.04 serverga o'rnatish.
# Ishlatish (root sifatida, loyiha /opt/javohir-bot ga ko'chirilgandan keyin):
#   bash /opt/javohir-bot/deploy/setup.sh
set -euo pipefail
APP=/opt/javohir-bot

# Xotira kam serverlar uchun swap (yo'q bo'lsa 1 GB)
if [ "$(swapon --show --noheadings | wc -l)" = "0" ]; then
  fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "swap: 1G qo'shildi"
fi

apt-get update -qq
# LibreOffice grafik interfeyssiz (yengil). Times New Roman o'rniga Liberation Serif, Calibri o'rniga Carlito.
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends python3 python3-venv python3-pip \
    libreoffice-writer-nogui libreoffice-impress-nogui libreoffice-calc-nogui \
    fonts-dejavu-core fonts-liberation fonts-crosextra-carlito fonts-crosextra-caladea >/dev/null

# alohida foydalanuvchi (root emas)
id -u javohirbot >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin javohirbot

cd "$APP"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install --upgrade pip -q
.venv/bin/pip install -r requirements.txt -q
mkdir -p data
chown -R javohirbot:javohirbot "$APP"
chmod 600 "$APP/.env"

cp "$APP/deploy/javohirbot.service" /etc/systemd/system/javohirbot.service
systemctl daemon-reload
systemctl enable javohirbot
systemctl restart javohirbot
sleep 8
systemctl --no-pager status javohirbot | head -12
echo "Tayyor. Loglar: journalctl -u javohirbot -f   yoki   tail -f $APP/data/bot.log"
