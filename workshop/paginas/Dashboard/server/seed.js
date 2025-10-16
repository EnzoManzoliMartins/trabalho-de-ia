const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'events.db');
const db = new sqlite3.Database(DB_PATH);

const events = [
  { planet: 'Mercury', date: '2004-01-15', title: 'Observação de manchas', description: 'Manchas na superfície registradas.' },
  { planet: 'Mercury', date: '2011-03-18', title: 'MESSENGER órbita', description: 'Sonda entra em órbita de Mercúrio.' },
  { planet: 'Mercury', date: '2015-04-30', title: 'Fim da MESSENGER', description: 'Missão é concluída.' },

  { planet: 'Venus', date: '2006-11-09', title: 'Venus Express', description: 'ESA insere sonda em órbita de Vênus.' },
  { planet: 'Venus', date: '2010-12-07', title: 'Nuvens detalhadas', description: 'Mapeamento detalhado das nuvens.' },
  { planet: 'Venus', date: '2021-06-02', title: 'Novas missões anunciadas', description: 'NASA anuncia DAVINCI+ e VERITAS.' },

  { planet: 'Earth', date: '1969-07-20', title: 'Apollo 11', description: 'Pouso na Lua (referência terrestre).' },
  { planet: 'Earth', date: '1998-11-20', title: 'ISS módulo Zarya', description: 'Estação Espacial Internacional inicia.' },
  { planet: 'Earth', date: '2020-12-21', title: 'Grande Conjunção', description: 'Júpiter e Saturno em grande aproximação.' },

  { planet: 'Mars', date: '1997-07-04', title: 'Pathfinder pousa', description: 'Primeiro rover, Sojourner.' },
  { planet: 'Mars', date: '2012-08-06', title: 'Curiosity pousa', description: 'Laboratório científico em Marte.' },
  { planet: 'Mars', date: '2021-02-18', title: 'Perseverance pousa', description: 'Rover procura bioassinaturas.' },

  { planet: 'Jupiter', date: '1995-12-07', title: 'Galileo em órbita', description: 'Missão começa sua ciência.' },
  { planet: 'Jupiter', date: '2000-12-30', title: 'Cassini flyby', description: 'Gravidade auxiliar rumo a Saturno.' },
  { planet: 'Jupiter', date: '2016-07-05', title: 'Juno em órbita', description: 'Estuda atmosfera e magnetosfera.' },

  { planet: 'Saturn', date: '2004-07-01', title: 'Cassini em órbita', description: 'Missão de longa duração.' },
  { planet: 'Saturn', date: '2005-01-14', title: 'Huygens em Titã', description: 'Pouso histórico em lua de Saturno.' },
  { planet: 'Saturn', date: '2017-09-15', title: 'Grand Finale', description: 'Fim da missão Cassini.' },

  { planet: 'Uranus', date: '1986-01-24', title: 'Voyager 2 flyby', description: 'Única visita a Urano.' },
  { planet: 'Uranus', date: '2007-12-07', title: 'Equinócio raro', description: 'Mudança de iluminação sazonal.' },
  { planet: 'Uranus', date: '2023-03-15', title: 'Propostas de missão', description: 'Estudos conceituais avançam.' },

  { planet: 'Neptune', date: '1989-08-25', title: 'Voyager 2 flyby', description: 'Primeiras imagens de Tritão detalhadas.' },
  { planet: 'Neptune', date: '2011-07-12', title: '1 ano desde descoberta', description: 'Primeira translação completa desde 1846.' },
  { planet: 'Neptune', date: '2022-09-07', title: 'Imagens JWST', description: 'Anéis visíveis em alta resolução.' }
];

function run() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      planet TEXT NOT NULL,
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT
    )`);

    db.run('DELETE FROM events');

    const stmt = db.prepare('INSERT INTO events (planet, date, title, description) VALUES (?,?,?,?)');
    for (const e of events) {
      stmt.run(e.planet, e.date, e.title, e.description);
    }
    stmt.finalize((err) => {
      if (err) console.error(err);
      else console.log(`Seed inseriu ${events.length} eventos.`);
    });
  });
}

run();

db.close();
