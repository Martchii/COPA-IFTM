const LEAGUE_DATA = {
  M: {
    editions: {
      ed1: {
        id: "ed1",
        name: "Edição 1 (2025.2)",
        status: "Concluída",
        statusRight: "Campeão: Os90 (40 x 32)",
        metricsLabel: "PTS, REB, AST",
        hasAdvancedStats: false,
        champion: "Os90",
        runnerUp: "All Star",
        finalScore: "40 x 32",
        finalScoreA: 40,
        finalScoreB: 32,
        fmvp: "Igor",
        fmvpNote: "22 PTS na Grande Final",
        standings: [
          { team: "Os90", w: 3, l: 0, pct: "1.000", pf: 146, pa: 96, diff: "+50", status: "Campeão (40-32)", captain: "Henrique", color: "#cfe2f3" },
          { team: "All Star", w: 2, l: 1, pct: ".667", pf: 116, pa: 110, diff: "+6", status: "Vice-Campeão", captain: "Isaac", color: "#fff2cc" },
          { team: "Loud", w: 1, l: 2, pct: ".333", pf: 135, pa: 162, diff: "-27", status: "Eliminado (3º)", captain: "Nycolas", color: "#d9ead3" },
          { team: "Six Seven", w: 0, l: 3, pct: ".000", pf: 112, pa: 141, diff: "-29", status: "Eliminado (4º)", captain: "Martinelli", color: "#e6e6e6" }
        ],
        draft: [
          { pick: 1, round: 1, player: "Vinicius", team: "All Star" },
          { pick: 2, round: 1, player: "Gabigol", team: "Loud" },
          { pick: 3, round: 1, player: "Matheus", team: "Os90" },
          { pick: 4, round: 1, player: "PP", team: "Six Seven" },
          { pick: 5, round: 2, player: "Thales", team: "Six Seven" },
          { pick: 6, round: 2, player: "Zanuto", team: "Os90" },
          { pick: 7, round: 2, player: "Uva", team: "Loud" },
          { pick: 8, round: 2, player: "Resende", team: "All Star" },
          { pick: 9, round: 3, player: "Testa", team: "All Star" },
          { pick: 10, round: 3, player: "Jean", team: "Loud" },
          { pick: 11, round: 3, player: "Igor", team: "Os90" },
          { pick: 12, round: 3, player: "PH", team: "Six Seven" },
          { pick: 13, round: 4, player: "Neto", team: "Six Seven" },
          { pick: 14, round: 4, player: "Nunes", team: "Os90" },
          { pick: 15, round: 4, player: "Araujo", team: "Loud" },
          { pick: 16, round: 4, player: "Zé", team: "All Star" },
          { pick: 17, round: 5, player: "Yuri", team: "All Star" },
          { pick: 18, round: 5, player: "Hugo", team: "Loud" },
          { pick: 19, round: 5, player: "Eryck", team: "Os90" },
          { pick: 20, round: 5, player: "Goularte", team: "Six Seven" },
          { pick: 21, round: 6, player: "Barbosa", team: "Six Seven" },
          { pick: 22, round: 6, player: "Asafee", team: "Os90" },
          { pick: 23, round: 6, player: "Nathan", team: "Loud" }
        ],
        undrafted: [
          { player: "Isaac", status: "Não draftado (Capitão - All Star)", team: "All Star" },
          { player: "Nycolas", status: "Não draftado (Capitão - Loud)", team: "Loud" },
          { player: "Henrique", status: "Não draftado (Capitão - Os90)", team: "Os90" },
          { player: "Martinelli", status: "Não draftado (Capitão - Six Seven)", team: "Six Seven" },
          { player: "Vasco", status: "Não draftado (Convidado)", team: "All Star" }
        ],
        awards: {
          MVP: [
            { player: "Matheus", desc: "20.7 PPG, 8.0 RPG, 1.3 APG (Campeão)" },
            { player: "Martinelli", desc: "22.3 PPG, 17.0 RPG, 1.7 APG (Jogo de 40 PTS)" },
            { player: "Igor", desc: "12.7 PPG, 5.3 RPG, 6.0 APG + FMVP" },
            { player: "Vinicius", desc: "14.7 PPG, 3.3 RPG, 1.3 APG (Vice-Campeão)" },
            { player: "Gabigol", desc: "15.0 PPG, 4.7 RPG, 2.0 APG" }
          ],
          DPOC: [
            { player: "Zanuto", desc: "Vencedor DPOC • 13.3 RPG, âncora defensiva invicta" },
            { player: "PP", desc: "16.7 RPG na Fase de Grupos" },
            { player: "Martinelli", desc: "17.0 RPG na Fase de Grupos" },
            { player: "Henrique", desc: "6.3 RPG, marcação individual" },
            { player: "Isaac", desc: "5.3 RPG na Fase de Grupos" }
          ],
          LVP: [
            { player: "Asafee", desc: "Vencedor LVP • 0.3 PPG, 0.7 RPG, 0.0 APG (3J)" },
            { player: "Neto", desc: "0.0 PPG, 3.5 RPG, 0.0 APG (2J)" },
            { player: "Yuri", desc: "0.0 PPG, 1.7 RPG, 0.3 APG (3J)" },
            { player: "Barbosa", desc: "0.7 PPG, 1.0 RPG, 0.0 APG (3J)" },
            { player: "PH", desc: "2.0 PPG, 4.0 RPG, 2.0 APG (1J)" }
          ]
        },
        games: [
          {
            id: "ed1-g1", date: "12/06/2025", stage: "Fase de Grupos — Dia 1", isPlayoff: false,
            teamA: "Os90", scoreA: 32, teamB: "Six Seven", scoreB: 28,
            boxA: [
              { player: "Asafee", pts: 0, reb: 0, ast: 0 },
              { player: "Eryck", pts: 0, reb: 1, ast: 0 },
              { player: "Henrique", pts: 4, reb: 7, ast: 2 },
              { player: "Igor", pts: 4, reb: 2, ast: 6 },
              { player: "Matheus", pts: 16, reb: 8, ast: 2, potg: true },
              { player: "Nunes", pts: 0, reb: 6, ast: 0 },
              { player: "Zanuto", pts: 8, reb: 13, ast: 1 }
            ],
            boxB: [
              { player: "Barbosa", pts: 0, reb: 3, ast: 0 },
              { player: "Goularte", pts: 0, reb: 2, ast: 0 },
              { player: "Martinelli", pts: 13, reb: 16, ast: 3 },
              { player: "Neto", dnp: true },
              { player: "PH", pts: 2, reb: 4, ast: 2 },
              { player: "PP", pts: 12, reb: 20, ast: 0 },
              { player: "Thales", pts: 1, reb: 1, ast: 2 }
            ]
          },
          {
            id: "ed1-g2", date: "12/06/2025", stage: "Fase de Grupos — Dia 1", isPlayoff: false,
            teamA: "All Star", scoreA: 45, teamB: "Loud", scoreB: 29,
            boxA: [
              { player: "Asafee", pts: 0, reb: 1, ast: 0, sub: true },
              { player: "Isaac", pts: 10, reb: 6, ast: 1 },
              { player: "PP", pts: 9, reb: 18, ast: 7, sub: true },
              { player: "Resende", dnp: true },
              { player: "Testa", dnp: true },
              { player: "Vinicius", pts: 24, reb: 5, ast: 2, potg: true },
              { player: "Yuri", pts: 0, reb: 2, ast: 0 },
              { player: "Zé", pts: 2, reb: 15, ast: 1 }
            ],
            boxB: [
              { player: "Araujo", pts: 3, reb: 2, ast: 0 },
              { player: "Gabigol", pts: 18, reb: 5, ast: 2 },
              { player: "Hugo", pts: 0, reb: 10, ast: 0 },
              { player: "Jean", pts: 0, reb: 1, ast: 0 },
              { player: "Nathan", dnp: true },
              { player: "Nycolas", pts: 3, reb: 6, ast: 0 },
              { player: "Uva", pts: 5, reb: 20, ast: 0 }
            ]
          },
          {
            id: "ed1-g3", date: "12/06/2025", stage: "Fase de Grupos — Dia 1", isPlayoff: false,
            teamA: "Os90", scoreA: 61, teamB: "Loud", scoreB: 40,
            boxA: [
              { player: "Asafee", pts: 0, reb: 2, ast: 0 },
              { player: "Eryck", pts: 0, reb: 0, ast: 2 },
              { player: "Henrique", pts: 8, reb: 3, ast: 3 },
              { player: "Igor", pts: 20, reb: 2, ast: 5 },
              { player: "Matheus", pts: 27, reb: 8, ast: 0, potg: true },
              { player: "Nunes", pts: 0, reb: 5, ast: 1 },
              { player: "Zanuto", pts: 6, reb: 17, ast: 6 }
            ],
            boxB: [
              { player: "Araujo", pts: 5, reb: 4, ast: 2 },
              { player: "Gabigol", pts: 12, reb: 2, ast: 1 },
              { player: "Hugo", pts: 2, reb: 2, ast: 2 },
              { player: "Jean", pts: 6, reb: 5, ast: 2 },
              { player: "Nathan", dnp: true },
              { player: "Nycolas", pts: 9, reb: 3, ast: 3 },
              { player: "Uva", pts: 6, reb: 16, ast: 2 }
            ]
          },
          {
            id: "ed1-g4", date: "13/12/2025", stage: "Fase de Grupos — Dia 2", isPlayoff: false,
            teamA: "All Star", scoreA: 43, teamB: "Six Seven", scoreB: 28,
            boxA: [
              { player: "Isaac", pts: 11, reb: 3, ast: 0 },
              { player: "Resende", pts: 12, reb: 11, ast: 1, potg: true },
              { player: "Testa", pts: 8, reb: 8, ast: 1 },
              { player: "Vasco", pts: 6, reb: 6, ast: 0 },
              { player: "Vinicius", pts: 4, reb: 2, ast: 1 },
              { player: "Yuri", pts: 0, reb: 0, ast: 1 },
              { player: "Zé", pts: 2, reb: 8, ast: 0 }
            ],
            boxB: [
              { player: "Barbosa", pts: 2, reb: 0, ast: 0 },
              { player: "Goularte", pts: 0, reb: 1, ast: 2 },
              { player: "Martinelli", pts: 14, reb: 17, ast: 2 },
              { player: "Neto", pts: 0, reb: 3, ast: 0 },
              { player: "PH", dnp: true },
              { player: "PP", pts: 10, reb: 18, ast: 0 },
              { player: "Thales", pts: 2, reb: 1, ast: 2 }
            ]
          },
          {
            id: "ed1-g5", date: "13/12/2025", stage: "Fase de Grupos — Dia 2", isPlayoff: false,
            teamA: "All Star", scoreA: 28, teamB: "Os90", scoreB: 53,
            boxA: [
              { player: "Isaac", pts: 2, reb: 7, ast: 1 },
              { player: "Resende", pts: 6, reb: 10, ast: 2 },
              { player: "Testa", pts: 4, reb: 7, ast: 0 },
              { player: "Vasco", pts: 0, reb: 5, ast: 0 },
              { player: "Vinicius", pts: 16, reb: 3, ast: 1 },
              { player: "Yuri", pts: 0, reb: 3, ast: 0 },
              { player: "Zé", pts: 0, reb: 8, ast: 2 }
            ],
            boxB: [
              { player: "Asafee", pts: 1, reb: 0, ast: 0 },
              { player: "Eryck", dnp: true },
              { player: "Henrique", pts: 7, reb: 9, ast: 4 },
              { player: "Igor", pts: 14, reb: 12, ast: 7, potg: true },
              { player: "Matheus", pts: 19, reb: 8, ast: 2 },
              { player: "Nunes", pts: 4, reb: 13, ast: 0 },
              { player: "Zanuto", pts: 8, reb: 10, ast: 0 }
            ]
          },
          {
            id: "ed1-g6", date: "13/12/2025", stage: "Fase de Grupos — Dia 2", isPlayoff: false,
            teamA: "Loud", scoreA: 66, teamB: "Six Seven", scoreB: 56,
            boxA: [
              { player: "Araujo", dnp: true },
              { player: "Gabigol", pts: 12, reb: 7, ast: 3 },
              { player: "Hugo", dnp: true },
              { player: "Jean", pts: 5, reb: 4, ast: 2 },
              { player: "Matheus", pts: 18, reb: 2, ast: 2, sub: true },
              { player: "Nathan", dnp: true },
              { player: "Nycolas", pts: 11, reb: 4, ast: 4 },
              { player: "Uva", pts: 8, reb: 14, ast: 2 },
              { player: "Vinicius", pts: 12, reb: 0, ast: 2, sub: true }
            ],
            boxB: [
              { player: "Barbosa", dnp: true },
              { player: "Goularte", pts: 4, reb: 6, ast: 0 },
              { player: "Martinelli", pts: 40, reb: 18, ast: 0, potg: true },
              { player: "Neto", pts: 0, reb: 4, ast: 0 },
              { player: "PH", dnp: true },
              { player: "PP", pts: 7, reb: 12, ast: 0 },
              { player: "Thales", pts: 5, reb: 4, ast: 2 }
            ]
          },
          {
            id: "ed1-final", date: "15/12/2025", stage: "FINAL — Jogo Único (Rebotes e Assistências estimados)", isPlayoff: true,
            teamA: "Os90", scoreA: 40, teamB: "All Star", scoreB: 32,
            boxA: [
              { player: "Asafee", dnp: true },
              { player: "Eryck", pts: 0, reb: 0, ast: 0 },
              { player: "Henrique", pts: 6, reb: 6, ast: 3, estimated: true },
              { player: "Igor", pts: 22, reb: 7, ast: 8, estimated: true, potg: true },
              { player: "Matheus", pts: 8, reb: 5, ast: 1, estimated: true },
              { player: "Nunes", pts: 4, reb: 8, ast: 0, estimated: true },
              { player: "Zanuto", pts: 0, reb: 11, ast: 2, estimated: true }
            ],
            boxB: [
              { player: "Isaac", pts: 6, reb: 5, ast: 1, estimated: true },
              { player: "Resende", pts: 7, reb: 9, ast: 1, estimated: true },
              { player: "Testa", pts: 0, reb: 6, ast: 0, estimated: true },
              { player: "Vasco", dnp: true },
              { player: "Vinicius", pts: 14, reb: 3, ast: 2, estimated: true },
              { player: "Yuri", dnp: true },
              { player: "Zé", dnp: true },
              { player: "PP", pts: 5, reb: 12, ast: 1, sub: true, estimated: true }
            ]
          }
        ]
      },

      ed2: {
        id: "ed2",
        name: "Edição 2 (2026.1)",
        status: "Concluída",
        statusRight: "Campeão: Uzbequistão (68 x 38)",
        metricsLabel: "PTS, REB, AST",
        hasAdvancedStats: false,
        champion: "Uzbequistão",
        runnerUp: "Brasil",
        finalScore: "68 x 38",
        finalScoreA: 68,
        finalScoreB: 38,
        fmvp: "Vinicius",
        fmvpNote: "17 PTS na Final",
        standings: [
          { team: "Uzbequistão", w: 2, l: 1, pct: ".667", pf: 155, pa: 144, diff: "+11", status: "Campeão (68-38)", captain: "Vinicius", color: "#d9ead3" },
          { team: "Brasil", w: 2, l: 1, pct: ".667", pf: 149, pa: 150, diff: "-1", status: "Vice-Campeão", captain: "Gabigol", color: "#fff2cc" },
          { team: "Japão", w: 1, l: 2, pct: ".333", pf: 145, pa: 148, diff: "-3", status: "Eliminado (3º)", captain: "Luis Otavio", color: "#e6e6e6" },
          { team: "Mongólia", w: 1, l: 2, pct: ".333", pf: 139, pa: 146, diff: "-7", status: "Eliminado (4º)", captain: "Martinelli", color: "#f4cccc" }
        ],
        draft: [
          { pick: 1, round: 1, player: "Resende", team: "Brasil" },
          { pick: 2, round: 1, player: "Matheus", team: "Uzbequistão" },
          { pick: 3, round: 1, player: "Pedrinho", team: "Mongólia" },
          { pick: 4, round: 1, player: "Nunes", team: "Japão" },
          { pick: 5, round: 2, player: "Isaac", team: "Japão" },
          { pick: 6, round: 2, player: "Nycolas", team: "Mongólia" },
          { pick: 7, round: 2, player: "Uva", team: "Uzbequistão" },
          { pick: 8, round: 2, player: "Zanuto", team: "Brasil" },
          { pick: 9, round: 3, player: "Fábio", team: "Brasil" },
          { pick: 10, round: 3, player: "PP", team: "Uzbequistão" },
          { pick: 11, round: 3, player: "Henrique", team: "Mongólia" },
          { pick: 12, round: 3, player: "Franklyn", team: "Japão" },
          { pick: 13, round: 4, player: "Zé", team: "Japão" },
          { pick: 14, round: 4, player: "Nathan", team: "Mongólia" },
          { pick: 15, round: 4, player: "Thales", team: "Uzbequistão" },
          { pick: 16, round: 4, player: "Luiz Paulo", team: "Brasil" },
          { pick: 17, round: 5, player: "Hugo", team: "Brasil" },
          { pick: 18, round: 5, player: "Jean", team: "Uzbequistão" },
          { pick: 19, round: 5, player: "Walisson", team: "Mongólia" },
          { pick: 20, round: 5, player: "Igor", team: "Japão" },
          { pick: 21, round: 6, player: "Marcus", team: "Japão" },
          { pick: 22, round: 6, player: "Eryck", team: "Mongólia" },
          { pick: 23, round: 6, player: "Araujo", team: "Uzbequistão" },
          { pick: 24, round: 6, player: "Goularte", team: "Brasil" }
        ],
        undrafted: [
          { player: "Gabigol", status: "Não draftado (Capitão - Brasil)", team: "Brasil" },
          { player: "Vinicius", status: "Não draftado (Capitão - Uzbequistão)", team: "Uzbequistão" },
          { player: "Martinelli", status: "Não draftado (Capitão - Mongólia)", team: "Mongólia" },
          { player: "Luis Otavio", status: "Não draftado (Capitão - Japão)", team: "Japão" },
          { player: "KH", status: "Não draftado (Convidado)", team: "Brasil" },
          { player: "Galuppo", status: "Não draftado (Convidado)", team: "Japão" },
          { player: "Felipe", status: "Não draftado (Convidado)", team: "Mongólia" }
        ],
        awards: {
          MVP: [
            { player: "Matheus", desc: "Bicampeão MVP • 22.0 PPG, 7.7 RPG, 1.3 APG (Campeão)" },
            { player: "Fábio", desc: "21.0 PPG, 4.7 RPG, 0.3 APG (Vice-Campeão)" },
            { player: "Martinelli", desc: "18.0 PPG, 18.0 RPG, 2.3 APG" },
            { player: "Resende", desc: "14.5 PPG, 13.5 RPG, 1.5 APG (Vice-Campeão)" },
            { player: "Igor", desc: "18.5 PPG, 3.0 RPG, 4.0 APG" }
          ],
          DPOC: [
            { player: "PP", desc: "Vencedor DPOC • 20.3 RPG (Jogo de 28 REB)" },
            { player: "Martinelli", desc: "18.0 RPG na Fase de Grupos" },
            { player: "Jean", desc: "5.7 PPG, 4.0 RPG, defesa de perímetro campeã" },
            { player: "Resende", desc: "13.5 RPG, proteção de aro" },
            { player: "Zanuto", desc: "19 REB na Fase de Grupos (DNP na Final)" }
          ],
          MIP: [
            { player: "Nunes", desc: "Vencedor MIP • +3.7 PPG (1.3 → 5.0), +6.0 RPG (8.0 → 14.0) e +0.7 APG (0.3 → 1.0)" },
            { player: "Resende", desc: "+5.5 PPG (9.0 → 14.5) e +3.0 RPG (10.5 → 13.5) — 1ª Pick do Draft" },
            { player: "Igor", desc: "+5.8 PPG (12.7 → 18.5) — maior salto de pontuação e 2º cestinha da Ed. 2" },
            { player: "Zé", desc: "+3.0 PPG (1.3 → 4.3) e +0.3 APG (1.0 → 1.3)" },
            { player: "Henrique", desc: "+3.2 PPG (6.3 → 9.5) e +2.2 RPG (6.3 → 8.5)" }
          ],
          LVP: [
            { player: "Thales", desc: "Vencedor LVP • 0.0 PPG, 1.5 RPG, 2.0 APG (2J)" },
            { player: "Testa", desc: "2.0 PPG, 18.0 RPG, 0.0 APG (1J)" },
            { player: "Hugo", desc: "1.0 PPG, 5.5 RPG, 0.0 APG (2J)" },
            { player: "Zanuto", desc: "Queda ofensiva (7.3 → 5.0 PPG)" },
            { player: "Eryck", desc: "2.0 PPG, 0.5 RPG, 0.0 APG (2J)" }
          ]
        },
        games: [
          {
            id: "ed2-g1", date: "11/07/2026", stage: "Fase de Grupos — 1ª Rodada", isPlayoff: false,
            teamA: "Japão", scoreA: 48, teamB: "Mongólia", scoreB: 53,
            boxA: [
              { player: "Galuppo", pts: 13, reb: 4, ast: 1 },
              { player: "Isaac", pts: 5, reb: 7, ast: 0 },
              { player: "Igor", pts: 13, reb: 3, ast: 7 },
              { player: "Zé", pts: 2, reb: 5, ast: 1 },
              { player: "Nunes", pts: 10, reb: 16, ast: 0 },
              { player: "Franklyn", pts: 1, reb: 2, ast: 0 },
              { player: "Marcus", pts: 4, reb: 10, ast: 0 },
              { player: "Luis Otavio", dnp: true }
            ],
            boxB: [
              { player: "Henrique", pts: 9, reb: 7, ast: 1 },
              { player: "Martinelli", pts: 22, reb: 22, ast: 1, potg: true },
              { player: "Eryck", pts: 2, reb: 0, ast: 0 },
              { player: "Nathan", pts: 0, reb: 1, ast: 0 },
              { player: "Walisson", pts: 0, reb: 5, ast: 0 },
              { player: "Nycolas", pts: 3, reb: 5, ast: 1 },
              { player: "Pedrinho", pts: 17, reb: 1, ast: 4 }
            ]
          },
          {
            id: "ed2-g2", date: "11/07/2026", stage: "Fase de Grupos — 1ª Rodada", isPlayoff: false,
            teamA: "Brasil", scoreA: 56, teamB: "Uzbequistão", scoreB: 55,
            boxA: [
              { player: "Zanuto", pts: 6, reb: 20, ast: 1 },
              { player: "Resende", pts: 16, reb: 16, ast: 0 },
              { player: "Gabigol", pts: 10, reb: 1, ast: 3 },
              { player: "Goularte", pts: 0, reb: 0, ast: 0 },
              { player: "Fábio", pts: 21, reb: 2, ast: 0, potg: true },
              { player: "Hugo", pts: 0, reb: 3, ast: 0 },
              { player: "Luiz Paulo", pts: 3, reb: 5, ast: 4 }
            ],
            boxB: [
              { player: "Vinicius", pts: 13, reb: 3, ast: 5 },
              { player: "Matheus", pts: 25, reb: 10, ast: 0 },
              { player: "Uva", pts: 2, reb: 9, ast: 0 },
              { player: "Thales", pts: 0, reb: 2, ast: 1 },
              { player: "Araujo", pts: 6, reb: 2, ast: 0 },
              { player: "PP", pts: 6, reb: 20, ast: 3 },
              { player: "Jean", pts: 3, reb: 3, ast: 2 }
            ]
          },
          {
            id: "ed2-g3", date: "18/07/2026", stage: "Fase de Grupos — 2ª Rodada", isPlayoff: false,
            teamA: "Japão", scoreA: 51, teamB: "Brasil", scoreB: 46,
            boxA: [
              { player: "Galuppo", dnp: true },
              { player: "Isaac", pts: 5, reb: 10, ast: 4 },
              { player: "Igor", pts: 24, reb: 3, ast: 1, potg: true },
              { player: "Zé", pts: 2, reb: 5, ast: 1 },
              { player: "Nunes", pts: 4, reb: 18, ast: 2 },
              { player: "Franklyn", pts: 2, reb: 10, ast: 1 },
              { player: "Marcus", pts: 2, reb: 10, ast: 0 },
              { player: "Luis Otavio", pts: 12, reb: 1, ast: 4 }
            ],
            boxB: [
              { player: "Zanuto", dnp: true },
              { player: "Resende", dnp: true },
              { player: "Gabigol", pts: 9, reb: 6, ast: 0 },
              { player: "Goularte", dnp: true },
              { player: "Fábio", pts: 18, reb: 3, ast: 0 },
              { player: "Hugo", pts: 2, reb: 8, ast: 0 },
              { player: "Luiz Paulo", pts: 5, reb: 5, ast: 4 },
              { player: "KH", pts: 12, reb: 14, ast: 2 }
            ]
          },
          {
            id: "ed2-g4", date: "18/07/2026", stage: "Fase de Grupos — 2ª Rodada", isPlayoff: false,
            teamA: "Uzbequistão", scoreA: 51, teamB: "Mongólia", scoreB: 42,
            boxA: [
              { player: "Vinicius", pts: 11, reb: 5, ast: 2 },
              { player: "Matheus", pts: 24, reb: 10, ast: 0, potg: true },
              { player: "Uva", pts: 6, reb: 8, ast: 0 },
              { player: "Thales", pts: 0, reb: 1, ast: 3 },
              { player: "Araujo", dnp: true },
              { player: "PP", pts: 4, reb: 13, ast: 1 },
              { player: "Jean", pts: 6, reb: 5, ast: 1 }
            ],
            boxB: [
              { player: "Henrique", pts: 10, reb: 10, ast: 5 },
              { player: "Martinelli", pts: 15, reb: 15, ast: 4 },
              { player: "Eryck", pts: 2, reb: 1, ast: 0 },
              { player: "Nathan", dnp: true },
              { player: "Walisson", pts: 4, reb: 2, ast: 1 },
              { player: "Nycolas", pts: 2, reb: 5, ast: 0 },
              { player: "Pedrinho", pts: 9, reb: 2, ast: 0 }
            ]
          },
          {
            id: "ed2-g5", date: "25/07/2026", stage: "Fase de Grupos — 3ª Rodada", isPlayoff: false,
            teamA: "Japão", scoreA: 46, teamB: "Uzbequistão", scoreB: 49,
            boxA: [
              { player: "Galuppo", pts: 14, reb: 3, ast: 7 },
              { player: "Isaac", pts: 11, reb: 10, ast: 1 },
              { player: "Igor", dnp: true },
              { player: "Zé", pts: 9, reb: 8, ast: 2 },
              { player: "Nunes", pts: 1, reb: 8, ast: 1 },
              { player: "Franklyn", pts: 2, reb: 3, ast: 0 },
              { player: "Marcus", dnp: true },
              { player: "Luis Otavio", pts: 9, reb: 6, ast: 1 }
            ],
            boxB: [
              { player: "Vinicius", pts: 10, reb: 3, ast: 4 },
              { player: "Matheus", pts: 17, reb: 3, ast: 4 },
              { player: "Uva", pts: 12, reb: 17, ast: 2, potg: true },
              { player: "Thales", dnp: true },
              { player: "Araujo", pts: 0, reb: 2, ast: 2 },
              { player: "PP", pts: 2, reb: 28, ast: 2 },
              { player: "Jean", pts: 8, reb: 4, ast: 1 }
            ]
          },
          {
            id: "ed2-g6", date: "25/07/2026", stage: "Fase de Grupos — 3ª Rodada", isPlayoff: false,
            teamA: "Brasil", scoreA: 47, teamB: "Mongólia", scoreB: 44,
            boxA: [
              { player: "Zanuto", pts: 4, reb: 15, ast: 1 },
              { player: "Resende", pts: 13, reb: 11, ast: 3 },
              { player: "Gabigol", pts: 4, reb: 2, ast: 4 },
              { player: "Goularte", dnp: true },
              { player: "Fábio", pts: 24, reb: 9, ast: 1, potg: true },
              { player: "Hugo", dnp: true },
              { player: "Luiz Paulo", pts: 2, reb: 9, ast: 5 },
              { player: "KH", dnp: true }
            ],
            boxB: [
              { player: "Henrique", dnp: true },
              { player: "Martinelli", pts: 17, reb: 17, ast: 2 },
              { player: "Eryck", dnp: true },
              { player: "Nathan", dnp: true },
              { player: "Walisson", pts: 13, reb: 0, ast: 3 },
              { player: "Nycolas", pts: 10, reb: 8, ast: 2 },
              { player: "Pedrinho", dnp: true },
              { player: "Felipe", pts: 2, reb: 5, ast: 0, sub: true },
              { player: "Testa", pts: 2, reb: 18, ast: 0 }
            ]
          },
          {
            id: "ed2-final", date: "01/08/2026", stage: "FINAL — Jogo Único", isPlayoff: true,
            teamA: "Brasil", scoreA: 38, teamB: "Uzbequistão", scoreB: 68,
            boxA: [
              { player: "Zanuto", dnp: true },
              { player: "Luiz Paulo", pts: 0, reb: 2, ast: 1 },
              { player: "Resende", pts: 21, reb: 14, ast: 0 },
              { player: "Gabigol", pts: 3, reb: 3, ast: 3 },
              { player: "KH", pts: 4, reb: 15, ast: 1 },
              { player: "Fábio", pts: 5, reb: 2, ast: 0 },
              { player: "Hugo", pts: 5, reb: 12, ast: 0 }
            ],
            boxB: [
              { player: "Vinicius", pts: 17, reb: 3, ast: 9, potg: true },
              { player: "Matheus", pts: 21, reb: 14, ast: 2 },
              { player: "Uva", pts: 15, reb: 11, ast: 1 },
              { player: "Thales", pts: 0, reb: 0, ast: 1 },
              { player: "Jean", pts: 9, reb: 4, ast: 2 },
              { player: "PP", pts: 6, reb: 11, ast: 4 }
            ]
          }
        ]
      },

      ed3: {
        id: "ed3",
        name: "Edição 3 (2026.2)",
        status: "Concluída",
        statusRight: "Campeão: Los Larpers (52 x 50)",
        metricsLabel: "PTS, REB, AST, ROUB (STL), BLK, TO",
        hasAdvancedStats: true,
        ongoing: false,
        champion: "Los Larpers",
        runnerUp: "La Grand Combinacion",
        finalScore: "52 x 50",
        finalScoreA: 52,
        finalScoreB: 50,
        fmvp: "Martinelli",
        fmvpNote: "28 PTS, 16 REB, 5 AST, 3 BLK na Final",
        standings: [
          { team: "Los Larpers", w: 3, l: 0, pct: "1.000", pf: 206, pa: 145, diff: "+61", status: "Campeão (52-50)", captain: "Thales", color: "#f4cccc" },
          { team: "La Grand Combinacion", w: 2, l: 1, pct: ".667", pf: 180, pa: 199, diff: "-19", status: "Vice-Campeão", captain: "Uva", color: "#d9ead3" },
          { team: "Os Caça Token", w: 1, l: 2, pct: ".333", pf: 176, pa: 180, diff: "-4", status: "Eliminado (3º)", captain: "Resende", color: "#e6e6e6" },
          { team: "Os Primos", w: 0, l: 3, pct: ".000", pf: 171, pa: 209, diff: "-38", status: "Eliminado (4º)", captain: "Igor", color: "#cfe2f3" }
        ],
        draft: [
          { pick: 1, round: 1, player: "Vinicius", team: "La Grand Combinacion" },
          { pick: 2, round: 1, player: "Pedrinho", team: "Os Primos" },
          { pick: 3, round: 1, player: "Matheus", team: "Os Caça Token" },
          { pick: 4, round: 1, player: "Martinelli", team: "Los Larpers" },
          { pick: 5, round: 2, player: "Luis Otavio", team: "Los Larpers" },
          { pick: 6, round: 2, player: "Fábio", team: "Os Caça Token" },
          { pick: 7, round: 2, player: "Henrique", team: "Os Primos" },
          { pick: 8, round: 2, player: "Gabigol", team: "La Grand Combinacion" },
          { pick: 9, round: 3, player: "Nycolas", team: "La Grand Combinacion" },
          { pick: 10, round: 3, player: "KH", team: "Os Primos" },
          { pick: 11, round: 3, player: "Luis Antônio", team: "Os Caça Token" },
          { pick: 12, round: 3, player: "Jean", team: "Los Larpers" },
          { pick: 13, round: 4, player: "PP", team: "Los Larpers" },
          { pick: 14, round: 4, player: "Zanuto", team: "Os Caça Token" },
          { pick: 15, round: 4, player: "Araujo", team: "Os Primos" },
          { pick: 16, round: 4, player: "Franklyn", team: "La Grand Combinacion" },
          { pick: 17, round: 5, player: "Walisson", team: "La Grand Combinacion" },
          { pick: 18, round: 5, player: "Marcus", team: "Os Primos" },
          { pick: 19, round: 5, player: "Luiz Paulo", team: "Os Caça Token" },
          { pick: 20, round: 5, player: "Zé", team: "Los Larpers" },
          { pick: 21, round: 6, player: "Nunes", team: "Los Larpers" },
          { pick: 22, round: 6, player: "Hugo", team: "Os Caça Token" },
          { pick: 23, round: 6, player: "Testa", team: "Os Primos" },
          { pick: 24, round: 6, player: "Felipe Cobo", team: "La Grand Combinacion" },
          { pick: 25, round: 7, player: "Lucas Henri", team: "La Grand Combinacion" }
        ],
        undrafted: [
          { player: "Uva", status: "Não draftado (Capitão - La Grand Combinacion)", team: "La Grand Combinacion" },
          { player: "Igor", status: "Não draftado (Capitão - Os Primos)", team: "Os Primos" },
          { player: "Resende", status: "Não draftado (Capitão - Os Caça Token)", team: "Os Caça Token" },
          { player: "Thales", status: "Não draftado (Capitão - Los Larpers)", team: "Los Larpers" }
        ],
        awards: {
          MVP: [
            { player: "Martinelli", desc: "Vencedor MVP • 32.0 PPG, 16.7 RPG, 4.7 APG na Fase de Grupos" },
            { player: "Vinicius", desc: "17.0 PPG, 3.7 RPG, 7.3 APG na Fase de Grupos" },
            { player: "Matheus", desc: "19.7 PPG, 13.7 RPG, 3.0 APG na Fase de Grupos" },
            { player: "Fábio", desc: "19.7 PPG, 3.0 RPG, 2.7 APG na Fase de Grupos" },
            { player: "Gabigol", desc: "16.0 PPG, 2.5 RPG, 4.5 APG na Fase de Grupos" }
          ],
          DPOC: [
            { player: "PP", desc: "Vencedor DPOC (Prêmio Duplo) • 9.3 RPG, 1.7 SPG, 2.3 BPG" },
            { player: "Jean", desc: "Vencedor DPOC (Prêmio Duplo) • 3.0 SPG na Fase de Grupos" },
            { player: "Martinelli", desc: "16.7 RPG, 1.7 SPG, 1.3 BPG na Fase de Grupos" },
            { player: "Nycolas", desc: "5.5 PPG, 8.5 RPG, 3.0 APG, 3.5 SPG na Fase de Grupos" },
            { player: "Matheus", desc: "13.7 RPG, 1.0 SPG, 1.0 BPG na Fase de Grupos" }
          ],
          MIP: [
            { player: "Franklyn", desc: "Vencedor MIP • +11.0 PPG (1.7 → 12.7), +2.3 RPG (5.0 → 7.3) e +0.3 APG (0.3 → 0.7)" },
            { player: "Uva", desc: "+6.3 PPG (6.7 → 13.0) e +1.0 RPG (11.3 → 12.3) vs Ed. 2" },
            { player: "Martinelli", desc: "+14.0 PPG (18.0 → 32.0) e +2.3 APG (2.3 → 4.7) vs Ed. 2" },
            { player: "Gabigol", desc: "+9.0 PPG (7.0 → 16.0) e +1.2 APG (3.3 → 4.5) vs Ed. 2" },
            { player: "Zé", desc: "+3.3 PPG (4.3 → 7.7) e +0.3 APG (1.3 → 1.7) vs Ed. 2" }
          ],
          LVP: [
            { player: "Testa", desc: "Vencedor LVP • 4.0 PPG, 7.5 RPG, 0.0 APG, 2.5 TPG (2J)" },
            { player: "Thales", desc: "2.0 PPG, 0.3 RPG, 2.0 APG, 2.0 TPG (3J)" },
            { player: "Araujo", desc: "4.7 PPG, 3.0 RPG, 0.3 APG, 1.0 TPG (3J)" },
            { player: "Hugo", desc: "1.0 PPG, 3.0 RPG, 0.5 APG, 0.0 TPG (2J)" },
            { player: "Walisson", desc: "3.5 PPG, 2.5 RPG, 1.0 APG, 2.0 TPG (2J)" }
          ]
        },
        games: [
          {
            id: "ed3-g1", date: "21/11/2026", stage: "Fase de Grupos — 1ª Rodada", isPlayoff: false,
            teamA: "La Grand Combinacion", scoreA: 29, teamB: "Los Larpers", scoreB: 76,
            boxA: [
              { player: "Uva", pts: 6, reb: 5, ast: 0, stl: 0, blk: 0, to: 3 },
              { player: "Vinicius", pts: 11, reb: 3, ast: 2, stl: 1, blk: 0, to: 4 },
              { player: "Gabigol", dnp: true },
              { player: "Nycolas", pts: 2, reb: 6, ast: 2, stl: 3, blk: 0, to: 2 },
              { player: "Franklyn", pts: 6, reb: 5, ast: 2, stl: 2, blk: 0, to: 1 },
              { player: "Felipe Cobo", pts: 0, reb: 3, ast: 0, stl: 0, blk: 0, to: 0 },
              { player: "Walisson", pts: 4, reb: 3, ast: 0, stl: 0, blk: 0, to: 2 },
              { player: "Lucas Henri", pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 2 }
            ],
            boxB: [
              { player: "Thales", dnp: true },
              { player: "Martinelli", pts: 43, reb: 19, ast: 5, stl: 1, blk: 0, to: 0, potg: true },
              { player: "PP", pts: 4, reb: 10, ast: 2, stl: 4, blk: 3, to: 2 },
              { player: "Luis Otavio", pts: 11, reb: 2, ast: 5, stl: 2, blk: 0, to: 0 },
              { player: "Zé", pts: 5, reb: 3, ast: 3, stl: 1, blk: 0, to: 2 },
              { player: "Nunes", pts: 7, reb: 4, ast: 0, stl: 0, blk: 0, to: 0 },
              { player: "Jean", pts: 6, reb: 2, ast: 3, stl: 4, blk: 0, to: 1 }
            ]
          },
          {
            id: "ed3-g2", date: "21/11/2026", stage: "Fase de Grupos — 1ª Rodada", isPlayoff: false,
            teamA: "Os Primos", scoreA: 47, teamB: "Os Caça Token", scoreB: 61,
            boxA: [
              { player: "Igor", pts: 19, reb: 9, ast: 6, stl: 1, blk: 0, to: 2 },
              { player: "Araujo", pts: 5, reb: 9, ast: 0, stl: 0, blk: 0, to: 2 },
              { player: "Pedrinho", pts: 2, reb: 4, ast: 6, stl: 0, blk: 1, to: 2 },
              { player: "Henrique", dnp: true },
              { player: "KH", pts: 13, reb: 9, ast: 3, stl: 1, blk: 0, to: 0 },
              { player: "Marcus", dnp: true },
              { player: "Testa", pts: 8, reb: 15, ast: 0, stl: 0, blk: 0, to: 3 }
            ],
            boxB: [
              { player: "Resende", pts: 13, reb: 19, ast: 2, stl: 3, blk: 3, to: 1 },
              { player: "Matheus", pts: 22, reb: 12, ast: 5, stl: 1, blk: 0, to: 1, potg: true },
              { player: "Hugo", pts: 2, reb: 6, ast: 1, stl: 0, blk: 0, to: 0 },
              { player: "Luis Antônio", dnp: true },
              { player: "Luiz Paulo", pts: 4, reb: 10, ast: 3, stl: 3, blk: 0, to: 2 },
              { player: "Fábio", pts: 20, reb: 4, ast: 4, stl: 0, blk: 0, to: 0 },
              { player: "Zanuto", dnp: true }
            ]
          },
          {
            id: "ed3-g3", date: "05/12/2026", stage: "Fase de Grupos — 2ª Rodada", isPlayoff: false,
            teamA: "Os Caça Token", scoreA: 50, teamB: "La Grand Combinacion", scoreB: 62,
            boxA: [
              { player: "Resende", pts: 15, reb: 9, ast: 0, stl: 0, blk: 1, to: 3 },
              { player: "Matheus", pts: 20, reb: 13, ast: 1, stl: 1, blk: 3, to: 3 },
              { player: "Hugo", dnp: true },
              { player: "Luis Antônio", pts: 7, reb: 5, ast: 1, stl: 0, blk: 0, to: 3 },
              { player: "Luiz Paulo", pts: 0, reb: 7, ast: 3, stl: 0, blk: 0, to: 5 },
              { player: "Fábio", pts: 8, reb: 2, ast: 2, stl: 0, blk: 0, to: 1 },
              { player: "Zanuto", dnp: true }
            ],
            boxB: [
              { player: "Uva", pts: 15, reb: 19, ast: 0, stl: 1, blk: 2, to: 2 },
              { player: "Vinicius", pts: 15, reb: 3, ast: 10, stl: 1, blk: 1, to: 2, potg: true },
              { player: "Gabigol", pts: 7, reb: 2, ast: 5, stl: 1, blk: 0, to: 2 },
              { player: "Nycolas", pts: 9, reb: 11, ast: 4, stl: 4, blk: 0, to: 0 },
              { player: "Franklyn", pts: 16, reb: 7, ast: 1, stl: 1, blk: 0, to: 1 },
              { player: "Felipe Cobo", dnp: true },
              { player: "Walisson", dnp: true },
              { player: "Lucas Henri", dnp: true }
            ]
          },
          {
            id: "ed3-g4", date: "05/12/2026", stage: "Fase de Grupos — 2ª Rodada", isPlayoff: false,
            teamA: "Los Larpers", scoreA: 59, teamB: "Os Primos", scoreB: 51,
            boxA: [
              { player: "Thales", pts: 4, reb: 0, ast: 1, stl: 2, blk: 0, to: 1 },
              { player: "Martinelli", pts: 27, reb: 15, ast: 3, stl: 2, blk: 1, to: 5, potg: true },
              { player: "PP", pts: 8, reb: 6, ast: 0, stl: 0, blk: 2, to: 2 },
              { player: "Luis Otavio", pts: 0, reb: 1, ast: 7, stl: 0, blk: 0, to: 1 },
              { player: "Zé", pts: 7, reb: 2, ast: 1, stl: 2, blk: 0, to: 4 },
              { player: "Nunes", pts: 8, reb: 9, ast: 0, stl: 3, blk: 0, to: 1 },
              { player: "Jean", pts: 5, reb: 0, ast: 0, stl: 4, blk: 0, to: 2 }
            ],
            boxB: [
              { player: "Igor", pts: 11, reb: 3, ast: 4, stl: 0, blk: 1, to: 6 },
              { player: "Araujo", pts: 3, reb: 0, ast: 0, stl: 0, blk: 0, to: 1 },
              { player: "Pedrinho", pts: 21, reb: 2, ast: 3, stl: 2, blk: 0, to: 2 },
              { player: "Henrique", pts: 8, reb: 2, ast: 1, stl: 0, blk: 0, to: 2 },
              { player: "KH", pts: 7, reb: 6, ast: 6, stl: 0, blk: 1, to: 2 },
              { player: "Marcus", dnp: true },
              { player: "Testa", pts: 0, reb: 0, ast: 0, stl: 1, blk: 1, to: 2 }
            ]
          },
          {
            id: "ed3-g5", date: "12/12/2026", stage: "Fase de Grupos — 3ª Rodada", isPlayoff: false,
            teamA: "Os Primos", scoreA: 73, teamB: "La Grand Combinacion", scoreB: 89,
            boxA: [
              { player: "Igor", pts: 33, reb: 8, ast: 5, stl: 4, blk: 0, to: 4 },
              { player: "Araujo", pts: 6, reb: 0, ast: 1, stl: 1, blk: 0, to: 0 },
              { player: "Pedrinho", pts: 16, reb: 7, ast: 3, stl: 1, blk: 2, to: 3 },
              { player: "Henrique", pts: 8, reb: 17, ast: 6, stl: 0, blk: 0, to: 0 },
              { player: "KH", dnp: true },
              { player: "Marcus", pts: 10, reb: 13, ast: 3, stl: 1, blk: 0, to: 0 },
              { player: "Testa", dnp: true }
            ],
            boxB: [
              { player: "Uva", pts: 18, reb: 13, ast: 0, stl: 1, blk: 1, to: 2 },
              { player: "Vinicius", pts: 25, reb: 5, ast: 10, stl: 2, blk: 1, to: 3, potg: true },
              { player: "Gabigol", pts: 25, reb: 3, ast: 4, stl: 0, blk: 0, to: 0 },
              { player: "Nycolas", dnp: true },
              { player: "Franklyn", pts: 15, reb: 1, ast: 1, stl: 0, blk: 0, to: 1 },
              { player: "Felipe Cobo", pts: 3, reb: 1, ast: 1, stl: 0, blk: 0, to: 0 },
              { player: "Walisson", pts: 3, reb: 2, ast: 2, stl: 1, blk: 0, to: 2 },
              { player: "Lucas Henri", dnp: true }
            ]
          },
          {
            id: "ed3-g6", date: "12/12/2026", stage: "Fase de Grupos — 3ª Rodada", isPlayoff: false,
            teamA: "Os Caça Token", scoreA: 65, teamB: "Los Larpers", scoreB: 71,
            boxA: [
              { player: "Resende", dnp: true },
              { player: "Matheus", pts: 17, reb: 16, ast: 3, stl: 1, blk: 0, to: 0 },
              { player: "Hugo", dnp: true },
              { player: "Luis Antônio", pts: 11, reb: 2, ast: 3, stl: 1, blk: 0, to: 4 },
              { player: "Luiz Paulo", dnp: true },
              { player: "Fábio", pts: 31, reb: 3, ast: 2, stl: 0, blk: 0, to: 3, potg: true },
              { player: "Zanuto", pts: 3, reb: 18, ast: 3, stl: 0, blk: 1, to: 3 },
              { player: "Uva", pts: 3, reb: 9, ast: 0, stl: 0, blk: 0, to: 1, sub: true }
            ],
            boxB: [
              { player: "Thales", pts: 2, reb: 1, ast: 3, stl: 2, blk: 1, to: 3 },
              { player: "Martinelli", pts: 26, reb: 16, ast: 6, stl: 2, blk: 3, to: 3 },
              { player: "PP", pts: 8, reb: 12, ast: 4, stl: 1, blk: 2, to: 1 },
              { player: "Luis Otavio", pts: 13, reb: 2, ast: 8, stl: 1, blk: 0, to: 1 },
              { player: "Zé", pts: 11, reb: 6, ast: 1, stl: 2, blk: 0, to: 1 },
              { player: "Nunes", pts: 4, reb: 4, ast: 1, stl: 6, blk: 0, to: 2 },
              { player: "Jean", pts: 7, reb: 2, ast: 1, stl: 5, blk: 0, to: 1 }
            ]
          },
          {
            id: "ed3-final", date: "15/12/2026", stage: "FINAL — Jogo Único", isPlayoff: true,
            teamA: "Los Larpers", scoreA: 52, teamB: "La Grand Combinacion", scoreB: 50,
            boxA: [
              { player: "Thales", pts: 0, reb: 2, ast: 0, stl: 0, blk: 0, to: 2 },
              { player: "Martinelli", pts: 28, reb: 16, ast: 5, stl: 1, blk: 3, to: 3, potg: true },
              { player: "PP", pts: 6, reb: 13, ast: 3, stl: 0, blk: 1, to: 0 },
              { player: "Luis Otavio", pts: 9, reb: 0, ast: 1, stl: 1, blk: 0, to: 1 },
              { player: "Zé", pts: 4, reb: 7, ast: 2, stl: 0, blk: 0, to: 3 },
              { player: "Nunes", dnp: true },
              { player: "Jean", pts: 5, reb: 3, ast: 1, stl: 2, blk: 0, to: 3 }
            ],
            boxB: [
              { player: "Uva", pts: 6, reb: 9, ast: 1, stl: 1, blk: 0, to: 0 },
              { player: "Vinicius", pts: 10, reb: 3, ast: 2, stl: 0, blk: 0, to: 3 },
              { player: "Gabigol", pts: 12, reb: 0, ast: 3, stl: 2, blk: 0, to: 2 },
              { player: "Nycolas", pts: 15, reb: 7, ast: 0, stl: 1, blk: 0, to: 1 },
              { player: "Franklyn", pts: 6, reb: 7, ast: 1, stl: 0, blk: 0, to: 0 },
              { player: "Felipe Cobo", dnp: true },
              { player: "Walisson", pts: 1, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 },
              { player: "Lucas Henri", dnp: true }
            ]
          }
        ]
      }
    }
  },

  F: {
    editions: {
      ed2: {
        id: "ed2",
        name: "Edição 2 (2026.1)",
        status: "Concluída",
        statusRight: "Campeã: República Tcheca (2 x 1 MD3)",
        metricsLabel: "PTS, REB, AST • Série MD3",
        hasAdvancedStats: false,
        champion: "República Tcheca",
        runnerUp: "Perú",
        finalScore: "2 x 1 (MD3)",
        finalScoreA: 2,
        finalScoreB: 1,
        standings: [
          { team: "República Tcheca", w: 2, l: 1, pct: ".667", pf: 79, pa: 75, diff: "+4", status: "Campeã (2-1 MD3)", captain: "Sarah", color: "#cfe2f3" },
          { team: "Perú", w: 1, l: 2, pct: ".333", pf: 75, pa: 79, diff: "-4", status: "Vice-Campeã", captain: "Júlia Gomes", color: "#f4cccc" }
        ],
        rosters: [
          { team: "República Tcheca", captain: "Sarah", players: ["Sarah", "Chieni", "Sophia", "Luiza", "Ana Laura", "Gabi Rocha"] },
          { team: "Perú", captain: "Júlia Gomes", players: ["Bianca", "Yasmin", "Isadora", "Taynah", "Dani", "Júlia Gomes"] }
        ],
        awards: {
          MVP: [
            { player: "Sophia", desc: "MVP Edição 2 • 10.7 PPG, 3.0 RPG, 0.7 APG (Jogo de 19 PTS)" },
            { player: "Sarah", desc: "9.0 PPG, 3.0 RPG, 1.3 APG (14 PTS no Jogo 3)" },
            { player: "Isadora", desc: "9.7 PPG, 4.3 RPG, 0.3 APG" },
            { player: "Ana Laura", desc: "2.0 PPG, 15.3 RPG, 0.3 APG" },
            { player: "Dani", desc: "5.3 PPG, 9.7 RPG, 0.3 APG" }
          ],
          DPOC: [
            { player: "Ana Laura", desc: "Defensora da Copa • 15.3 RPG na Série MD3" },
            { player: "Dani", desc: "9.7 RPG na Série MD3" },
            { player: "Luiza", desc: "6.0 RPG na Série MD3" },
            { player: "Yasmin", desc: "6.0 RPG na Série MD3" },
            { player: "Taynah", desc: "4.7 RPG na Série MD3" }
          ]
        },
        games: [
          {
            id: "fed2-g1", date: "11/07/2026", stage: "Série MD3 — Jogo 1", isPlayoff: false,
            teamA: "República Tcheca", scoreA: 16, teamB: "Perú", scoreB: 17,
            boxA: [
              { player: "Sarah", pts: 4, reb: 5, ast: 2 },
              { player: "Chieni", pts: 4, reb: 4, ast: 0 },
              { player: "Luiza", pts: 0, reb: 7, ast: 0 },
              { player: "Ana Laura", pts: 0, reb: 13, ast: 0 },
              { player: "Sophia", pts: 8, reb: 2, ast: 1 },
              { player: "Gabi Rocha", pts: 0, reb: 2, ast: 0 }
            ],
            boxB: [
              { player: "Bianca", pts: 6, reb: 1, ast: 1, potg: true },
              { player: "Taynah", pts: 0, reb: 6, ast: 0 },
              { player: "Dani", pts: 2, reb: 10, ast: 1 },
              { player: "Yasmin", pts: 1, reb: 7, ast: 0 },
              { player: "Júlia Gomes", pts: 4, reb: 5, ast: 0 },
              { player: "Isadora", pts: 4, reb: 5, ast: 0 }
            ]
          },
          {
            id: "fed2-g2", date: "18/07/2026", stage: "Série MD3 — Jogo 2", isPlayoff: false,
            teamA: "República Tcheca", scoreA: 34, teamB: "Perú", scoreB: 30,
            boxA: [
              { player: "Sarah", pts: 9, reb: 1, ast: 1 },
              { player: "Chieni", pts: 6, reb: 3, ast: 3 },
              { player: "Luiza", pts: 0, reb: 7, ast: 0 },
              { player: "Ana Laura", pts: 0, reb: 19, ast: 1 },
              { player: "Sophia", pts: 19, reb: 5, ast: 1, potg: true },
              { player: "Gabi Rocha", pts: 0, reb: 2, ast: 0 }
            ],
            boxB: [
              { player: "Bianca", pts: 6, reb: 4, ast: 3 },
              { player: "Taynah", pts: 0, reb: 5, ast: 0 },
              { player: "Dani", pts: 4, reb: 16, ast: 0 },
              { player: "Yasmin", pts: 0, reb: 0, ast: 0 },
              { player: "Júlia Gomes", pts: 6, reb: 6, ast: 1 },
              { player: "Isadora", pts: 14, reb: 3, ast: 0 }
            ]
          },
          {
            id: "fed2-g3", date: "25/07/2026", stage: "Série MD3 — Jogo 3 (Decisivo)", isPlayoff: false,
            teamA: "República Tcheca", scoreA: 29, teamB: "Perú", scoreB: 28,
            boxA: [
              { player: "Sarah", pts: 14, reb: 3, ast: 1, potg: true },
              { player: "Chieni", pts: 0, reb: 4, ast: 1 },
              { player: "Luiza", pts: 4, reb: 4, ast: 1 },
              { player: "Ana Laura", pts: 6, reb: 14, ast: 0 },
              { player: "Sophia", pts: 5, reb: 2, ast: 0 },
              { player: "Gabi Rocha", pts: 0, reb: 1, ast: 1 }
            ],
            boxB: [
              { player: "Bianca", pts: 0, reb: 3, ast: 1 },
              { player: "Taynah", pts: 0, reb: 3, ast: 0 },
              { player: "Dani", pts: 10, reb: 3, ast: 0 },
              { player: "Yasmin", pts: 2, reb: 11, ast: 0 },
              { player: "Júlia Gomes", pts: 5, reb: 3, ast: 3 },
              { player: "Isadora", pts: 11, reb: 5, ast: 1 }
            ]
          }
        ]
      },

      ed3: {
        id: "ed3",
        name: "Edição 3 (2026.2)",
        status: "Concluída",
        statusRight: "Campeã: Carne (2 x 0 MD3)",
        metricsLabel: "PTS, REB, AST, ROUB (STL), BLK, TO • Série MD3",
        hasAdvancedStats: true,
        champion: "Carne",
        runnerUp: "Mandioca",
        finalScore: "2 x 0 (MD3)",
        finalScoreA: 2,
        finalScoreB: 0,
        standings: [
          { team: "Carne", w: 2, l: 0, pct: "1.000", pf: 65, pa: 48, diff: "+17", status: "Campeã (2-0 MD3)", captain: "Bianca", color: "#fff2cc" },
          { team: "Mandioca", w: 0, l: 2, pct: ".000", pf: 48, pa: 65, diff: "-17", status: "Vice-Campeã", captain: "Sarah", color: "#fce5cd" }
        ],
        rosters: [
          { team: "Carne", captain: "Bianca", players: ["Bianca", "Júlia Gomes", "Taynah", "Isadora", "Gabi Rocha", "Mari", "Júlia Ribeiro"] },
          { team: "Mandioca", captain: "Sarah", players: ["Sarah", "Chieni", "Gabi Sousa", "Sophia", "Júlia Ronc.", "Ana Laura", "Kihara"] }
        ],
        awards: {
          MVP: [
            { player: "Bianca", desc: "MVP Edição 3 • 7.0 PPG, 3.5 RPG, 3.0 APG, 4.0 SPG (Campeã)" },
            { player: "Isadora", desc: "15.5 PPG, 3.0 RPG (20 PTS no Jogo 2 do Título)" },
            { player: "Júlia Ronc.", desc: "9.0 PPG, 12.5 RPG" },
            { player: "Sarah", desc: "5.0 PPG, 3.5 APG, 3.5 SPG" },
            { player: "Júlia Gomes", desc: "3.0 PPG, 13.0 RPG" }
          ],
          DPOC: [
            { player: "Taynah", desc: "Defensora da Copa • 11.5 RPG, 2.0 SPG (Campeã)" },
            { player: "Ana Laura", desc: "12.0 RPG, 1.0 SPG" },
            { player: "Júlia Gomes", desc: "13.0 RPG na Série MD3" },
            { player: "Mari", desc: "3.5 RPG, 2.0 BPG" },
            { player: "Bianca", desc: "4.0 SPG, 0.5 BPG" }
          ]
        },
        games: [
          {
            id: "fed3-g1", date: "21/11/2026", stage: "Série MD3 — Jogo 1", isPlayoff: false,
            teamA: "Carne", scoreA: 30, teamB: "Mandioca", scoreB: 20,
            boxA: [
              { player: "Taynah", pts: 3, reb: 15, ast: 0, stl: 4, blk: 0, to: 2 },
              { player: "Mari", pts: 4, reb: 3, ast: 3, stl: 0, blk: 1, to: 3 },
              { player: "Júlia Gomes", pts: 4, reb: 15, ast: 1, stl: 0, blk: 0, to: 3 },
              { player: "Bianca", pts: 8, reb: 4, ast: 4, stl: 6, blk: 1, to: 3, potg: true },
              { player: "Isadora", pts: 11, reb: 3, ast: 2, stl: 3, blk: 0, to: 3 },
              { player: "Gabi Rocha", dnp: true },
              { player: "Júlia Ribeiro", dnp: true }
            ],
            boxB: [
              { player: "Ana Laura", dnp: true },
              { player: "Chieni", pts: 3, reb: 8, ast: 0, stl: 0, blk: 1, to: 2 },
              { player: "Sarah", pts: 3, reb: 1, ast: 3, stl: 6, blk: 0, to: 3 },
              { player: "Gabi Sousa", pts: 0, reb: 1, ast: 1, stl: 0, blk: 0, to: 1 },
              { player: "Sophia", pts: 6, reb: 5, ast: 0, stl: 2, blk: 0, to: 2 },
              { player: "Júlia Ronc.", pts: 8, reb: 19, ast: 0, stl: 0, blk: 1, to: 6 },
              { player: "Kihara", dnp: true }
            ]
          },
          {
            id: "fed3-g2", date: "05/12/2026", stage: "Série MD3 — Jogo 2 (Título)", isPlayoff: false,
            teamA: "Carne", scoreA: 35, teamB: "Mandioca", scoreB: 28,
            boxA: [
              { player: "Taynah", pts: 0, reb: 8, ast: 0, stl: 0, blk: 0, to: 8 },
              { player: "Mari", pts: 4, reb: 4, ast: 4, stl: 2, blk: 3, to: 7 },
              { player: "Júlia Gomes", pts: 2, reb: 11, ast: 1, stl: 0, blk: 0, to: 2 },
              { player: "Bianca", pts: 6, reb: 3, ast: 2, stl: 2, blk: 0, to: 1 },
              { player: "Isadora", pts: 20, reb: 3, ast: 0, stl: 0, blk: 0, to: 5, potg: true },
              { player: "Gabi Rocha", pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 1 },
              { player: "Júlia Ribeiro", pts: 3, reb: 6, ast: 2, stl: 0, blk: 0, to: 3 }
            ],
            boxB: [
              { player: "Ana Laura", pts: 0, reb: 12, ast: 0, stl: 1, blk: 0, to: 1 },
              { player: "Chieni", pts: 2, reb: 8, ast: 1, stl: 0, blk: 1, to: 4 },
              { player: "Sarah", pts: 7, reb: 2, ast: 4, stl: 1, blk: 0, to: 13 },
              { player: "Gabi Sousa", dnp: true },
              { player: "Sophia", pts: 3, reb: 1, ast: 1, stl: 1, blk: 0, to: 2 },
              { player: "Júlia Ronc.", pts: 10, reb: 6, ast: 0, stl: 1, blk: 0, to: 4 },
              { player: "Kihara", pts: 6, reb: 21, ast: 1, stl: 0, blk: 0, to: 3 }
            ]
          }
        ]
      }
    }
  }
};

const PLAYER_ALIASES = {
  "Matheus": ["Pretão"],
  "Vinicius": ["Vini"],
  "Henrique": ["Henri"],
  "Nycolas": ["Nicolas"],
  "Luis Otavio": ["Lolo"],
  "Luiz Paulo": ["Luis Uic", "Luiz"],
  "Pedrinho": ["Pedrin"],
  "Goularte": ["Gabriel"],
  "Marcus": ["Marcos"],
  "Franklyn": ["Franklin"],
  "Júlia Gomes": ["Julia", "Julia Gomes"],
  "Júlia Ronc.": ["Julia R."],
  "Júlia Ribeiro": ["Julia Rib"],
  "Gabi Rocha": ["Gabi"]
};
