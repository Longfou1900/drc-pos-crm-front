## Full run
./start.sh
or
drc-start

## Run Database
cd ~/Downloads/drc-pos-crm-back
docker compose -f infra/docker-compose.yml up -d

or

cd infra/
docker compose up -d

## Run backend
cd /api/
npm run start:dev


