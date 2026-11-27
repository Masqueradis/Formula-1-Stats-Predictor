'use strict';

const season = require('../../seeders/data/season2026');

// Учебные данные живут только в памяти процесса, БД не используется.
const races = season.races.map((race, index) => ({
  id: index + 1,
  externalId: race.externalId,
  name: race.name,
  circuit: race.circuit,
  country: race.country,
  date: race.date,
  round: race.round,
}));

let nextId = races.length + 1;

function all() {
  return races;
}

function find(id) {
  const numericId = Number(id);
  return races.find((race) => race.id === numericId);
}

function add({ name, circuit, country, date, round }) {
  const race = {
    id: nextId,
    externalId: `demo-${nextId}`,
    name: String(name).trim(),
    circuit: String(circuit).trim(),
    country: String(country || '—').trim(),
    date: String(date).trim(),
    round: Number(round) || races.length + 1,
  };
  nextId += 1;
  races.push(race);
  return race;
}

module.exports = { all, find, add };
