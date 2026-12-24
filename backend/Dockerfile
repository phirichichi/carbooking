
FROM node:24-bookworm-slim

WORKDIR /app

# Required to compile native dependencies such as better-sqlite3.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       python3 \
       make \
       g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm ci

COPY . .

# Generate the Prisma client before compiling TypeScript.
RUN npm run db:generate

RUN npm run build

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "run", "start"]
