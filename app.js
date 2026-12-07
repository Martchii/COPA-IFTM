let state = {
  category: "M",
  edition: "ed3",
  tab: "overview",
  statsMode: "perGame",
  sortCol: "ppg",
  sortAsc: false,
  selectedPlayer: null,
  selectedTeam: null,
  selectedTeamEd: null
};

function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function getPhotoPath(playerName) {
  return `fotos/${slugify(playerName)}.jpeg`;
}

function getLogoPath(teamName) {
  return `logos/${slugify(teamName)}.jpeg`;
}

function calcGameScore(row) {
  const pts = row.pts || 0;
  const reb = row.reb || 0;
  const ast = row.ast || 0;
  const stl = row.stl || 0;
  const blk = row.blk || 0;
  const to = row.to || 0;
  return +(pts + 0.5 * reb + 0.7 * ast + stl + 0.7 * blk - to).toFixed(1);
}

function getEditionIds(category) {
  return Object.keys(LEAGUE_DATA[category].editions);
}

function getTeamRank(editionObj, teamName) {
  const idx = editionObj.standings.findIndex(s => s.team === teamName);
  return idx === -1 ? 99 : idx + 1;
}

function findEditionByTeam(category, teamName) {
  const edIds = getEditionIds(category);
  if (state.edition !== "career") {
    const curEd = LEAGUE_DATA[category].editions[state.edition];
    if (curEd && curEd.standings.some(s => s.team === teamName)) return state.edition;
  }
  for (let i = edIds.length - 1; i >= 0; i--) {
    const ed = LEAGUE_DATA[category].editions[edIds[i]];
    if (ed.standings.some(s => s.team === teamName)) return edIds[i];
  }
  return edIds[edIds.length - 1];
}

function renderTeamLinksHtml(teamStr, edId = null) {
  if (!teamStr || teamStr === "—") return "—";
  return teamStr.split(" / ").map(t => {
    const clean = t.trim();
    const argEd = edId ? `'${edId}'` : "null";
    return `<span class="team-link" onclick="openTeamProfile('${clean}', ${argEd})">${clean}</span>`;
  }).join(" / ");
}

function computeEditionStats(category, edId) {
  const ed = LEAGUE_DATA[category].editions[edId];
  const map = {};

  const ensurePlayer = (name, team) => {
    if (!map[name]) {
      map[name] = {
        name,
        team,
        g: 0,
        pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0,
        pg: 0, pPts: 0, pReb: 0, pAst: 0, pStl: 0, pBlk: 0, pTo: 0,
        gamesLog: []
      };
    }
    if (team && !map[name].team) map[name].team = team;
  };

  if (ed.draft) ed.draft.forEach(d => ensurePlayer(d.player, d.team));
  if (ed.undrafted) ed.undrafted.forEach(u => ensurePlayer(u.player, u.team));
  if (ed.rosters) ed.rosters.forEach(r => r.players.forEach(p => ensurePlayer(p, r.team)));

  ed.games.forEach(game => {
    if (game.upcoming) return;

    const allActiveEntries = [...(game.boxA || []), ...(game.boxB || [])].filter(e => !e.dnp);
    const hasExplicitPotg = allActiveEntries.some(e => e.potg === true);
    let bestGmscVal = -Infinity;
    if (!hasExplicitPotg && allActiveEntries.length > 0) {
      allActiveEntries.forEach(e => {
        const score = calcGameScore(e);
        if (score > bestGmscVal) bestGmscVal = score;
      });
    }

    const processSide = (box, teamName, oppName, scoreFor, scoreAgainst) => {
      box.forEach(entry => {
        ensurePlayer(entry.player, entry.sub ? null : teamName);
        const p = map[entry.player];
        if (!entry.sub && teamName) p.team = teamName;

        const resStr = scoreFor > scoreAgainst ? `V (${scoreFor}-${scoreAgainst})` : `D (${scoreFor}-${scoreAgainst})`;
        if (entry.dnp) {
          p.gamesLog.push({
            gameId: game.id, edId, edName: ed.name, date: game.date, stage: game.stage,
            team: teamName, opp: oppName, result: resStr, dnp: true, isPlayoff: game.isPlayoff, potg: false
          });
          return;
        }

        const gmsc = calcGameScore(entry);
        const isPotg = entry.potg === true || (!hasExplicitPotg && allActiveEntries.length > 0 && gmsc === bestGmscVal);

        p.gamesLog.push({
          gameId: game.id, edId, edName: ed.name, date: game.date, stage: game.stage,
          team: teamName, opp: oppName, result: resStr,
          pts: entry.pts || 0, reb: entry.reb || 0, ast: entry.ast || 0,
          stl: entry.stl ?? null, blk: entry.blk ?? null, to: entry.to ?? null,
          gmsc, sub: !!entry.sub, estimated: !!entry.estimated,
          potg: isPotg, isPlayoff: !!game.isPlayoff
        });

        if (entry.sub) return;

        if (game.isPlayoff) {
          p.pg += 1;
          p.pPts += entry.pts || 0;
          p.pReb += entry.reb || 0;
          p.pAst += entry.ast || 0;
          p.pStl += entry.stl || 0;
          p.pBlk += entry.blk || 0;
          p.pTo += entry.to || 0;
        } else {
          p.g += 1;
          p.pts += entry.pts || 0;
          p.reb += entry.reb || 0;
          p.ast += entry.ast || 0;
          p.stl += entry.stl || 0;
          p.blk += entry.blk || 0;
          p.to += entry.to || 0;
        }
      });
    };

    processSide(game.boxA, game.teamA, game.teamB, game.scoreA, game.scoreB);
    processSide(game.boxB, game.teamB, game.teamA, game.scoreB, game.scoreA);
  });

  const list = Object.values(map).map(p => {
    const g = p.g || 0;
    const pg = p.pg || 0;
    return {
      ...p,
      ppg: g ? +(p.pts / g).toFixed(1) : 0,
      rpg: g ? +(p.reb / g).toFixed(1) : 0,
      apg: g ? +(p.ast / g).toFixed(1) : 0,
      spg: g && ed.hasAdvancedStats ? +(p.stl / g).toFixed(1) : null,
      bpg: g && ed.hasAdvancedStats ? +(p.blk / g).toFixed(1) : null,
      tpg: g && ed.hasAdvancedStats ? +(p.to / g).toFixed(1) : null,
      pPpg: pg ? +(p.pPts / pg).toFixed(1) : 0,
      pRpg: pg ? +(p.pReb / pg).toFixed(1) : 0,
      pApg: pg ? +(p.pAst / pg).toFixed(1) : 0,
      teamRank: getTeamRank(ed, p.team),
      awardsList: []
    };
  });

  const eligible = list.filter(p => p.g >= 2);
  const rankStat = (statKey, codePrefix) => {
    const sorted = [...eligible].sort((a, b) => (b[statKey] - a[statKey]) || (a.teamRank - b.teamRank));
    sorted.slice(0, 5).forEach((p, idx) => {
      if (p[statKey] > 0) {
        p.awardsList.push({
          code: `${codePrefix}-${idx + 1}`,
          gold: idx === 0,
          edId,
          type: codePrefix
        });
      }
    });
  };

  rankStat("ppg", "PTS");
  rankStat("rpg", "REB");
  rankStat("apg", "AST");
  if (ed.hasAdvancedStats) {
    rankStat("spg", "STL");
    rankStat("bpg", "BLK");
  }

  ["MVP", "DPOY", "MIP", "LVP"].forEach(cat => {
    const arr = ed.awards?.[cat] || [];
    arr.slice(0, 5).forEach((item, idx) => {
      const target = list.find(x => x.name === item.player);
      if (target) {
        target.awardsList.push({
          code: `${cat}-${idx + 1}`,
          gold: idx === 0 && cat !== "LVP",
          edId,
          type: cat
        });
      }
    });
  });

  list.forEach(p => {
    if (p.team === ed.champion) {
      p.awardsList.unshift({ code: "CHAMP", gold: true, edId, type: "CHAMP" });
    }
    if (p.name === ed.fmvp) {
      p.awardsList.unshift({ code: "FMVP", gold: true, edId, type: "FMVP" });
    }
  });

  return list;
}

function computeCareerStats(category) {
  const edIds = getEditionIds(category);
  const careerMap = {};

  edIds.forEach(edId => {
    const edStats = computeEditionStats(category, edId);
    const ed = LEAGUE_DATA[category].editions[edId];
    edStats.forEach(p => {
      if (!careerMap[p.name]) {
        careerMap[p.name] = {
          name: p.name,
          teams: new Set(),
          editionsCount: 0,
          g: 0, pts: 0, reb: 0, ast: 0,
          advG: 0, stl: 0, blk: 0, to: 0,
          pg: 0, pPts: 0, pReb: 0, pAst: 0,
          seasons: [],
          gamesLog: [],
          allAwards: []
        };
      }
      const c = careerMap[p.name];
      if (p.team) c.teams.add(p.team);
      c.editionsCount += 1;
      c.g += p.g;
      c.pts += p.pts;
      c.reb += p.reb;
      c.ast += p.ast;
      if (ed.hasAdvancedStats) {
        c.advG += p.g;
        c.stl += p.stl;
        c.blk += p.blk;
        c.to += p.to;
      }
      c.pg += p.pg;
      c.pPts += p.pPts;
      c.pReb += p.pReb;
      c.pAst += p.pAst;
      c.seasons.push({ edId, edName: ed.name, ...p });
      c.gamesLog.push(...p.gamesLog);
      p.awardsList.forEach(a => c.allAwards.push({ ...a, edLabel: edId.toUpperCase() }));
    });
  });

  return Object.values(careerMap).map(c => ({
    ...c,
    team: Array.from(c.teams).join(" / ") || "—",
    ppg: c.g ? +(c.pts / c.g).toFixed(1) : 0,
    rpg: c.g ? +(c.reb / c.g).toFixed(1) : 0,
    apg: c.g ? +(c.ast / c.g).toFixed(1) : 0,
    spg: c.advG ? +(c.stl / c.advG).toFixed(1) : null,
    bpg: c.advG ? +(c.blk / c.advG).toFixed(1) : null,
    tpg: c.advG ? +(c.to / c.advG).toFixed(1) : null,
    pPpg: c.pg ? +(c.pPts / c.pg).toFixed(1) : 0,
    pRpg: c.pg ? +(c.pReb / c.pg).toFixed(1) : 0,
    pApg: c.pg ? +(c.pAst / c.pg).toFixed(1) : 0
  }));
}

function computeCategoryAllTimeHighs(category) {
  const careerList = computeCareerStats(category);
  const highs = {
    pts: 0,
    reb: 0,
    ast: 0,
    stl: 0,
    blk: 0,
    gmsc: 0,
    dd: 0,
    td: 0
  };

  careerList.forEach(p => {
    let pDd = 0;
    let pTd = 0;

    p.gamesLog.forEach(g => {
      if (g.dnp || g.sub) return;
      if ((g.pts || 0) > highs.pts) highs.pts = g.pts || 0;
      if ((g.reb || 0) > highs.reb) highs.reb = g.reb || 0;
      if ((g.ast || 0) > highs.ast) highs.ast = g.ast || 0;
      if ((g.stl || 0) > highs.stl) highs.stl = g.stl || 0;
      if ((g.blk || 0) > highs.blk) highs.blk = g.blk || 0;
      if ((g.gmsc || 0) > highs.gmsc) highs.gmsc = g.gmsc || 0;

      const catsOver10 = [g.pts || 0, g.reb || 0, g.ast || 0, g.stl || 0, g.blk || 0].filter(v => v >= 10).length;
      if (catsOver10 >= 2) pDd += 1;
      if (catsOver10 >= 3) pTd += 1;
    });

    if (pDd > highs.dd) highs.dd = pDd;
    if (pTd > highs.td) highs.td = pTd;
  });

  return highs;
}

function getDraftHistory(category, playerName) {
  if (category === "F") return [];
  const history = [];
  getEditionIds(category).forEach(edId => {
    const ed = LEAGUE_DATA[category].editions[edId];
    const picked = (ed.draft || []).find(d => d.player === playerName);
    if (picked) {
      history.push(`${ed.name}: ${picked.round}ª rodada (Pick #${picked.pick} - <span class="team-link" onclick="openTeamProfile('${picked.team}', '${edId}')">${picked.team}</span>)`);
      return;
    }
    const und = (ed.undrafted || []).find(u => u.player === playerName);
    if (und) {
      history.push(`${ed.name}: ${und.status} — <span class="team-link" onclick="openTeamProfile('${und.team}', '${edId}')">${und.team}</span>`);
    }
  });
  return history;
}

function handleCategoryChange(cat) {
  state.category = cat;
  state.selectedPlayer = null;
  state.selectedTeam = null;
  const edSelect = document.getElementById("editionSelect");
  const draftTab = document.getElementById("navDraftTab");
  const sub = document.getElementById("headerSubtitle");

  if (cat === "F") {
    draftTab.classList.add("hidden");
    sub.textContent = "Divisão Feminina • Edição 2 (2026.1) & Edição 3 (2026.2)";
    edSelect.innerHTML = `
      <option value="ed3">Edição 3 (2026.2)</option>
      <option value="ed2">Edição 2 (2026.1)</option>
      <option value="career">Carreira (All-Time)</option>
    `;
    if (state.edition === "ed1") state.edition = "ed3";
    if (state.tab === "draft") state.tab = "overview";
  } else {
    draftTab.classList.remove("hidden");
    sub.textContent = "Divisão Masculina • Edição 1 (2025.2), Edição 2 (2026.1) & Edição 3 (2026.2)";
    edSelect.innerHTML = `
      <option value="ed3">Edição 3 (2026.2)</option>
      <option value="ed2">Edição 2 (2026.1)</option>
      <option value="ed1">Edição 1 (2025.2)</option>
      <option value="career">Carreira (All-Time)</option>
    `;
  }
  edSelect.value = state.edition;
  render();
}

function handleEditionChange(ed) {
  state.edition = ed;
  state.selectedPlayer = null;
  state.selectedTeam = null;
  render();
}

function navigateTo(tab, edOverride = null, scrollTarget = null) {
  if (edOverride) {
    state.edition = edOverride;
    document.getElementById("editionSelect").value = edOverride;
  }
  state.tab = tab;
  state.selectedPlayer = null;
  state.selectedTeam = null;
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  render();
  if (scrollTarget) {
    setTimeout(() => {
      const el = document.getElementById(scrollTarget);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (el.classList.contains("game-card")) {
          el.classList.add("target-highlight");
          setTimeout(() => el.classList.remove("target-highlight"), 2800);
        }
      }
    }, 70);
  }
}

function openGameBoxScore(edId, gameId) {
  navigateTo("games", edId, `game-${gameId}`);
}

function openPlayerProfile(playerName) {
  state.selectedPlayer = playerName;
  state.selectedTeam = null;
  document.getElementById("searchDropdown").classList.add("hidden");
  document.getElementById("playerSearch").value = "";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openTeamProfile(teamName, edId = null) {
  const targetEd = edId || findEditionByTeam(state.category, teamName);
  state.selectedTeam = teamName;
  state.selectedTeamEd = targetEd;
  state.selectedPlayer = null;
  document.getElementById("searchDropdown").classList.add("hidden");
  document.getElementById("playerSearch").value = "";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleSearch(query) {
  const dropdown = document.getElementById("searchDropdown");
  const q = query.trim().toLowerCase();
  if (!q) {
    dropdown.classList.add("hidden");
    return;
  }

  const teamsFound = [];
  getEditionIds(state.category).forEach(edId => {
    const ed = LEAGUE_DATA[state.category].editions[edId];
    ed.standings.forEach(s => {
      if (s.team.toLowerCase().includes(q)) {
        teamsFound.push({ team: s.team, edId, edName: ed.name });
      }
    });
  });

  const career = computeCareerStats(state.category);
  const playerMatches = career.filter(p => {
    const aliases = (PLAYER_ALIASES[p.name] || []).join(" ").toLowerCase();
    return p.name.toLowerCase().includes(q) || aliases.includes(q);
  });

  if (!teamsFound.length && !playerMatches.length) {
    dropdown.innerHTML = `<div class="search-item">Nenhum atleta ou equipe encontrado</div>`;
  } else {
    const teamsHtml = teamsFound.map(t => `
      <div class="search-item" onclick="openTeamProfile('${t.team}', '${t.edId}')">
        <strong>🛡️ ${t.team}</strong>
        <span>Equipe (${t.edName})</span>
      </div>
    `).join("");

    const playersHtml = playerMatches.map(p => `
      <div class="search-item" onclick="openPlayerProfile('${p.name}')">
        <strong>${p.name}</strong>
        <span>${p.team} (${p.g}J)</span>
      </div>
    `).join("");

    dropdown.innerHTML = teamsHtml + playersHtml;
  }
  dropdown.classList.remove("hidden");
}

document.addEventListener("click", e => {
  if (!e.target.closest(".search-wrapper")) {
    document.getElementById("searchDropdown").classList.add("hidden");
  }
});

function renderLeadersCard(title, unit, list, key, edId = null) {
  const top5 = [...list]
    .filter(p => p.g >= 2 && p[key] > 0)
    .sort((a, b) => (b[key] - a[key]) || ((a.teamRank || 99) - (b.teamRank || 99)))
    .slice(0, 5);

  return `
    <div class="bref-card">
      <h3><span>${title}</span><span style="color:#777;font-size:11px;">${unit}</span></h3>
      ${top5.length === 0 ? `<p style="color:#666;padding:6px 0;">Dados insuficientes (mín. 2 jogos).</p>` : top5.map((p, i) => `
        <div style="display:flex;justify-content:space-between;padding:5px 4px;border-bottom:1px solid #f0f0f0;${i === 0 ? "background:#fffdf0;" : ""}">
          <span>${i + 1}. <span class="player-link" onclick="openPlayerProfile('${p.name}')">${p.name}</span> <span style="color:#666;font-size:11px;">(${renderTeamLinksHtml(p.team, edId)})</span></span>
          <strong>${typeof p[key] === "number" && !Number.isInteger(p[key]) ? p[key].toFixed(1) : p[key]}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function renderOverview() {
  if (state.edition === "career") {
    const career = computeCareerStats(state.category);
    return `
      <div class="section-header">
        <h2>Recordes Históricos da Liga — ${state.category === "M" ? "Masculino" : "Feminino"}</h2>
        <span>Mínimo de 2 jogos regulares na carreira</span>
      </div>
      <div class="grid-3">
        ${renderLeadersCard("Cestinha (Pontos por Jogo)", "PPG", career, "ppg")}
        ${renderLeadersCard("Reboteiro(a) (Rebotes por Jogo)", "RPG", career, "rpg")}
        ${renderLeadersCard("Assistências (por Jogo)", "APG", career, "apg")}
      </div>
      <div class="grid-3">
        ${renderLeadersCard("Total de Pontos", "PTS", career, "pts")}
        ${renderLeadersCard("Total de Rebotes", "REB", career, "reb")}
        ${renderLeadersCard("Total de Assistências", "AST", career, "ast")}
      </div>
    `;
  }

  const ed = LEAGUE_DATA[state.category].editions[state.edition];
  const stats = computeEditionStats(state.category, state.edition);
  const eligible = stats.filter(p => p.g >= 2);
  const ptsLeader = [...eligible].sort((a, b) => (b.ppg - a.ppg) || (a.teamRank - b.teamRank))[0];
  const rebLeader = [...eligible].sort((a, b) => (b.rpg - a.rpg) || (a.teamRank - b.teamRank))[0];

  let heroKpis = "";
  if (ed.ongoing) {
    heroKpis = `
      <div class="kpi-card">
        <div class="kpi-label">LÍDER EM PONTOS (ATUAL)</div>
        <div class="kpi-value">${ptsLeader ? `<span class="player-link" onclick="openPlayerProfile('${ptsLeader.name}')">${ptsLeader.name}</span>` : "—"}</div>
        <div class="kpi-sub">${ptsLeader ? `${ptsLeader.ppg.toFixed(1)} PPG • ${ptsLeader.rpg.toFixed(1)} RPG` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">LÍDER EM REBOTES (ATUAL)</div>
        <div class="kpi-value">${rebLeader ? `<span class="player-link" onclick="openPlayerProfile('${rebLeader.name}')">${rebLeader.name}</span>` : "—"}</div>
        <div class="kpi-sub">${rebLeader ? `${rebLeader.rpg.toFixed(1)} RPG` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">PREMIAÇÕES DA ${ed.name.split(" ")[0].toUpperCase()} ${ed.id.replace("ed", "")}</div>
        <div class="kpi-value">A definir após Final</div>
        <div class="kpi-sub">${ed.fmvpNote}</div>
      </div>
    `;
  } else {
    const mvpWinner = ed.awards?.MVP?.[0];
    const dpoyWinner = ed.awards?.DPOY?.[0];
    const mipWinner = ed.awards?.MIP?.[0];
    const lvpWinner = ed.awards?.LVP?.[0];
    heroKpis = `
      ${mvpWinner ? `
        <div class="kpi-card">
          <div class="kpi-label">MVP DA TEMPORADA</div>
          <div class="kpi-value"><span class="player-link" onclick="openPlayerProfile('${mvpWinner.player}')">${mvpWinner.player}</span></div>
          <div class="kpi-sub">${mvpWinner.desc.split("•")[1]?.trim() || mvpWinner.desc}</div>
        </div>
      ` : ""}
      ${dpoyWinner ? `
        <div class="kpi-card">
          <div class="kpi-label">MELHOR DEFENSOR(A) — DPOY</div>
          <div class="kpi-value"><span class="player-link" onclick="openPlayerProfile('${dpoyWinner.player}')">${dpoyWinner.player}</span></div>
          <div class="kpi-sub">${dpoyWinner.desc.split("•")[1]?.trim() || dpoyWinner.desc}</div>
        </div>
      ` : ""}
      <div class="kpi-card">
        <div class="kpi-label">${state.category === "F" ? "MVP DA SÉRIE" : "MVP DAS FINAIS"}</div>
        <div class="kpi-value"><span class="player-link" onclick="openPlayerProfile('${ed.fmvp}')">${ed.fmvp}</span></div>
        <div class="kpi-sub">${ed.fmvpNote}</div>
      </div>
      ${mipWinner ? `
        <div class="kpi-card">
          <div class="kpi-label">MAIOR EVOLUÇÃO (MIP)</div>
          <div class="kpi-value"><span class="player-link" onclick="openPlayerProfile('${mipWinner.player}')">${mipWinner.player}</span></div>
          <div class="kpi-sub">Salto de produção vs Ed. 1</div>
        </div>
      ` : ""}
      ${lvpWinner ? `
        <div class="kpi-card">
          <div class="kpi-label">LVP (LESS VALUABLE)</div>
          <div class="kpi-value"><span class="player-link" onclick="openPlayerProfile('${lvpWinner.player}')">${lvpWinner.player}</span></div>
          <div class="kpi-sub">${lvpWinner.desc.split("•")[1]?.trim() || lvpWinner.desc}</div>
        </div>
      ` : ""}
    `;
  }

  let rightSideHtml = "";
  if (ed.ongoing) {
    const upcomingGames = ed.games.filter(g => g.upcoming);
    rightSideHtml = `
      <div>
        <div class="section-header" style="margin-top:0;">
          <h2>Próximos Jogos (12/12/2026)</h2>
          <span>Encerramento</span>
        </div>
        ${upcomingGames.map(g => `
          <div class="match-box">
            <div class="match-box-label">${g.stage.toUpperCase()} • ${g.date}</div>
            <div style="font-size:13px;">
              <span class="team-link" onclick="openTeamProfile('${g.teamA}', '${ed.id}')">${g.teamA}</span>
              <span style="color:#777;">x</span>
              <span class="team-link" onclick="openTeamProfile('${g.teamB}', '${ed.id}')">${g.teamB}</span>
            </div>
          </div>
        `).join("")}
        <div class="match-box">
          <div class="match-box-label">GRANDE FINAL • 12/12/2026</div>
          <div style="font-size:13px;"><strong>1º Colocado</strong> <span style="color:#777;">x</span> <strong>2º Colocado</strong></div>
        </div>
      </div>
    `;
  } else {
    rightSideHtml = `
      <div>
        <div class="section-header" style="margin-top:0;">
          <h2>${state.category === "F" ? "Série MD3 — Decisão" : "Playoffs — Grande Final"}</h2>
          <span>${ed.finalScore}</span>
        </div>
        <div class="match-box">
          <div class="match-box-label">RESULTADO DA DECISÃO</div>
          <div class="final-row winner">
            <span><span class="team-link" onclick="openTeamProfile('${ed.champion}', '${ed.id}')">${ed.champion}</span> <span class="champ-tag">${state.category === "F" ? "CAMPEÃ" : "CAMPEÃO"}</span></span>
            <span style="font-size:15px;">${ed.finalScoreA}</span>
          </div>
          <div class="final-row loser">
            <span><span class="team-link" onclick="openTeamProfile('${ed.runnerUp}', '${ed.id}')">${ed.runnerUp}</span> <span style="font-size:11px;color:#666;">(Vice)</span></span>
            <span style="font-size:15px;">${ed.finalScoreB}</span>
          </div>
          <div style="margin-top:8px;">
            <a onclick="navigateTo('games')" style="font-size:12px;">→ Ver Box Scores da Série/Final</a>
          </div>
        </div>
      </div>
    `;
  }

  const awardKeys = Object.keys(ed.awards || {});
  const awardConfigs = {
    MVP: { title: "🏆 MVP da Temporada (Top 5)", headClass: "award-head-mvp", badge: "1º LUGAR", isLvp: false },
    DPOY: { title: "🛡️ Melhor Defensor(a) — DPOY (Top 5)", headClass: "award-head-dpoy", badge: "1º LUGAR", isLvp: false },
    MIP: { title: "📈 Maior Evolução — MIP (Top 5)", headClass: "award-head-mip", badge: "1º LUGAR", isLvp: false },
    LVP: { title: "📉 LVP — Less Valuable (Top 5)", headClass: "award-head-lvp", badge: "1º LUGAR", isLvp: true }
  };

  return `
    <div class="season-hero">
      <div class="season-hero-top">
        <div>
          <div class="season-hero-title">
            <h2>Copa IFTM — ${ed.name}</h2>
            <span class="badge-status ${ed.ongoing ? "badge-ongoing" : "badge-done"}">${ed.status}</span>
          </div>
          <div class="season-hero-sub">Divisão ${state.category === "M" ? "Masculina" : "Feminina"} • Métricas: ${ed.metricsLabel}</div>
        </div>
        <div class="status-box-right">
          <span>${ed.ongoing ? "Status:" : "Campeã(o):"}</span>
          <span class="badge-status ${ed.ongoing ? "badge-ongoing" : "badge-done"}">${ed.statusRight}</span>
        </div>
      </div>
      <div class="hero-kpi-grid">${heroKpis}</div>
    </div>

    <div class="standings-layout">
      <div>
        <div class="section-header" style="margin-top:0;">
          <h2>Classificação — ${state.category === "F" ? "Série Melhor de 3" : "Temporada Regular"}</h2>
          <span>Clique na equipe para abrir o perfil do time</span>
        </div>
        <div class="table-wrap">
          <table class="bref-table">
            <thead>
              <tr>
                <th class="center">Pos</th>
                <th class="left">Equipe</th>
                <th class="left">Capitã(o)</th>
                <th class="center">V</th>
                <th class="center">D</th>
                <th class="center">%V</th>
                <th>PP</th>
                <th>PC</th>
                <th>Saldo</th>
                <th class="center">Situação</th>
              </tr>
            </thead>
            <tbody>
              ${ed.standings.map((s, i) => `
                <tr>
                  <td class="center"><strong>${i + 1}</strong></td>
                  <td class="left"><span class="team-pill" style="background:${s.color};" onclick="openTeamProfile('${s.team}', '${ed.id}')">${s.team}</span></td>
                  <td class="left"><span class="player-link" onclick="openPlayerProfile('${s.captain}')">${s.captain}</span></td>
                  <td class="center"><strong>${s.w}</strong></td>
                  <td class="center">${s.l}</td>
                  <td class="center">${s.pct}</td>
                  <td>${s.pf}</td>
                  <td>${s.pa}</td>
                  <td style="font-weight:700;color:${s.diff.startsWith("+") ? "#137333" : "#b31412"};">${s.diff}</td>
                  <td class="center">${s.status}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${rightSideHtml}
    </div>

    <div class="section-header">
      <h2>Líderes Estatísticos (League Leaders)</h2>
      <span>Mínimo 2 jogos na Temporada Regular</span>
    </div>
    <div class="grid-3">
      ${renderLeadersCard("Cestinha (Pontos por Jogo)", "PPG", stats, "ppg", ed.id)}
      ${renderLeadersCard("Reboteiro(a) (Rebotes por Jogo)", "RPG", stats, "rpg", ed.id)}
      ${renderLeadersCard("Assistências (por Jogo)", "APG", stats, "apg", ed.id)}
    </div>
    <div class="grid-3">
      ${renderLeadersCard("Total de Pontos", "PTS", stats, "pts", ed.id)}
      ${renderLeadersCard("Total de Rebotes", "REB", stats, "reb", ed.id)}
      ${renderLeadersCard("Total de Assistências", "AST", stats, "ast", ed.id)}
    </div>
    ${ed.hasAdvancedStats ? `
      <div class="grid-3">
        ${renderLeadersCard("Roubos de Bola (por Jogo)", "SPG", stats, "spg", ed.id)}
        ${renderLeadersCard("Tocos / Blocks (por Jogo)", "BPG", stats, "bpg", ed.id)}
        ${renderLeadersCard("Total de Roubos", "STL", stats, "stl", ed.id)}
      </div>
    ` : ""}

    ${awardKeys.length > 0 ? `
      <div class="section-header" id="awardsSection">
        <h2>Premiações Oficiais &amp; Votação Top 5 — ${ed.name}</h2>
        <span>Clique no atleta para abrir o perfil completo</span>
      </div>
      <div class="grid-4">
        ${awardKeys.map(k => {
          const cfg = awardConfigs[k];
          return `
            <div class="award-card">
              <div class="award-card-head ${cfg.headClass}">${cfg.title}</div>
              ${ed.awards[k].map((item, idx) => `
                <div class="award-row ${idx === 0 ? "first" : ""}">
                  <div class="award-row-top">
                    <span>${idx + 1}. <span class="player-link" onclick="openPlayerProfile('${item.player}')">${item.player}</span></span>
                    ${idx === 0 ? `<span class="winner-pill ${cfg.isLvp ? "lvp" : ""}">${cfg.badge}</span>` : ""}
                  </div>
                  <div class="award-desc">${item.desc}</div>
                </div>
              `).join("")}
            </div>
          `;
        }).join("")}
      </div>
    ` : ""}
  `;
}

function renderStatsTable() {
  const isCareer = state.edition === "career";
  const ed = isCareer ? null : LEAGUE_DATA[state.category].editions[state.edition];
  const rawList = isCareer ? computeCareerStats(state.category) : computeEditionStats(state.category, state.edition);
  const showAdv = isCareer || ed?.hasAdvancedStats;

  const isPlayoff = state.statsMode === "playoffs";
  const isTotals = state.statsMode === "totals";

  const filtered = rawList.filter(p => (isPlayoff ? p.pg > 0 : p.g > 0));
  const sortField = isPlayoff
    ? (state.sortCol === "rpg" ? "pRpg" : state.sortCol === "apg" ? "pApg" : "pPpg")
    : isTotals
      ? (state.sortCol === "rpg" ? "reb" : state.sortCol === "apg" ? "ast" : state.sortCol === "spg" ? "stl" : state.sortCol === "bpg" ? "blk" : "pts")
      : state.sortCol;

  filtered.sort((a, b) => {
    const va = a[sortField] ?? -1;
    const vb = b[sortField] ?? -1;
    return state.sortAsc ? va - vb : vb - va;
  });

  return `
    <div class="section-header">
      <h2>Estatísticas dos Atletas — ${isCareer ? "Carreira All-Time" : ed.name}</h2>
      <span>Clique nos cabeçalhos para ordenar</span>
    </div>

    <div class="sub-tabs">
      <button class="sub-tab-btn ${state.statsMode === "perGame" ? "active" : ""}" onclick="setStatsMode('perGame')">Médias por Jogo (Regular)</button>
      <button class="sub-tab-btn ${state.statsMode === "totals" ? "active" : ""}" onclick="setStatsMode('totals')">Totais (Regular)</button>
      ${state.category === "M" ? `<button class="sub-tab-btn ${state.statsMode === "playoffs" ? "active" : ""}" onclick="setStatsMode('playoffs')">Playoffs / Finais</button>` : ""}
    </div>

    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="center">#</th>
            <th class="left" onclick="setSort('name')">Atleta</th>
            <th class="left">Equipe</th>
            <th class="center" onclick="setSort('g')">J</th>
            <th onclick="setSort('ppg')">${isTotals ? "PTS" : "PTS/J"}</th>
            <th onclick="setSort('rpg')">${isTotals ? "REB" : "REB/J"}</th>
            <th onclick="setSort('apg')">${isTotals ? "AST" : "AST/J"}</th>
            ${showAdv && !isPlayoff ? `
              <th onclick="setSort('spg')">${isTotals ? "STL" : "STL/J"}</th>
              <th onclick="setSort('bpg')">${isTotals ? "BLK" : "BLK/J"}</th>
              <th onclick="setSort('tpg')">${isTotals ? "TO" : "TO/J"}</th>
            ` : ""}
          </tr>
        </thead>
        <tbody>
          ${filtered.map((p, idx) => `
            <tr>
              <td class="center">${idx + 1}</td>
              <td class="left"><span class="player-link" onclick="openPlayerProfile('${p.name}')">${p.name}</span></td>
              <td class="left">${renderTeamLinksHtml(p.team, isCareer ? null : ed.id)}</td>
              <td class="center">${isPlayoff ? p.pg : p.g}</td>
              <td><strong>${isPlayoff ? p.pPpg.toFixed(1) : isTotals ? p.pts : p.ppg.toFixed(1)}</strong></td>
              <td>${isPlayoff ? p.pRpg.toFixed(1) : isTotals ? p.reb : p.rpg.toFixed(1)}</td>
              <td>${isPlayoff ? p.pApg.toFixed(1) : isTotals ? p.ast : p.apg.toFixed(1)}</td>
              ${showAdv && !isPlayoff ? `
                <td>${isTotals ? p.stl : (p.spg !== null ? p.spg.toFixed(1) : "—")}</td>
                <td>${isTotals ? p.blk : (p.bpg !== null ? p.bpg.toFixed(1) : "—")}</td>
                <td>${isTotals ? p.to : (p.tpg !== null ? p.tpg.toFixed(1) : "—")}</td>
              ` : ""}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function setStatsMode(mode) {
  state.statsMode = mode;
  render();
}

function setSort(col) {
  if (state.sortCol === col) {
    state.sortAsc = !state.sortAsc;
  } else {
    state.sortCol = col;
    state.sortAsc = false;
  }
  render();
}

function renderGames() {
  const edIds = state.edition === "career" ? getEditionIds(state.category) : [state.edition];
  return edIds.map(edId => {
    const ed = LEAGUE_DATA[state.category].editions[edId];
    return `
      <div class="section-header">
        <h2>Súmulas &amp; Box Scores — ${ed.name}</h2>
        <span>${ed.status}</span>
      </div>
      ${ed.games.map(g => {
        if (g.upcoming) {
          return `
            <div class="game-card" id="game-${g.id}">
              <div class="game-scorebar">
                <span>${g.date} • ${g.stage}</span>
                <span>
                  <span class="team-link" onclick="openTeamProfile('${g.teamA}', '${ed.id}')">${g.teamA}</span>
                  x
                  <span class="team-link" onclick="openTeamProfile('${g.teamB}', '${ed.id}')">${g.teamB}</span>
                  (A disputar)
                </span>
              </div>
            </div>
          `;
        }

        const allBoxEntries = [...(g.boxA || []), ...(g.boxB || [])].filter(e => !e.dnp);
        const hasExplicitPotg = allBoxEntries.some(e => e.potg === true);
        const topGmsc = allBoxEntries.length
          ? Math.max(...allBoxEntries.map(e => calcGameScore(e)))
          : -Infinity;

        const renderBox = (team, box) => `
          <div class="table-wrap">
            <table class="bref-table">
              <thead>
                <tr>
                  <th class="left"><span class="team-link" onclick="openTeamProfile('${team}', '${ed.id}')">${team}</span></th>
                  <th>PTS</th>
                  <th>REB</th>
                  <th>AST</th>
                  ${ed.hasAdvancedStats ? `<th>STL</th><th>BLK</th><th>TO</th>` : ""}
                  <th>GmSc</th>
                </tr>
              </thead>
              <tbody>
                ${box.map(r => {
                  if (r.dnp) {
                    return `
                      <tr>
                        <td class="left"><span class="player-link" onclick="openPlayerProfile('${r.player}')">${r.player}</span></td>
                        <td colspan="${ed.hasAdvancedStats ? 7 : 4}" class="center" style="color:#888;">DNP (Não jogou)</td>
                      </tr>
                    `;
                  }
                  const isHighlight = r.potg === true || (!hasExplicitPotg && calcGameScore(r) === topGmsc);
                  return `
                    <tr class="${isHighlight ? "highlight-row" : ""}">
                      <td class="left">
                        <span class="player-link" onclick="openPlayerProfile('${r.player}')">${r.player}</span>
                        ${r.sub ? `<span style="font-size:10px;color:#777;">(sub)</span>` : ""}
                        ${isHighlight ? `<span style="font-size:10px;color:#9e6b00;font-weight:800;">★ Destaque</span>` : ""}
                      </td>
                      <td><strong>${r.pts}</strong></td>
                      <td>${r.reb}${r.estimated ? "*" : ""}</td>
                      <td>${r.ast}${r.estimated ? "*" : ""}</td>
                      ${ed.hasAdvancedStats ? `<td>${r.stl}</td><td>${r.blk}</td><td>${r.to}</td>` : ""}
                      <td>${calcGameScore(r)}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `;
        return `
          <div class="game-card" id="game-${g.id}">
            <div class="game-scorebar">
              <span>${g.date} • ${g.stage}</span>
              <span>
                <span class="team-link" onclick="openTeamProfile('${g.teamA}', '${ed.id}')">${g.teamA}</span>
                ${g.scoreA} x ${g.scoreB}
                <span class="team-link" onclick="openTeamProfile('${g.teamB}', '${ed.id}')">${g.teamB}</span>
              </span>
            </div>
            <div class="boxscore-grid">
              ${renderBox(g.teamA, g.boxA)}
              ${renderBox(g.teamB, g.boxB)}
            </div>
          </div>
        `;
      }).join("")}
    `;
  }).join("");
}

function renderDraft() {
  if (state.category === "F") {
    return `<div class="bref-card"><p>A categoria Feminina não utiliza sistema de Draft.</p></div>`;
  }
  const edIds = state.edition === "career" ? getEditionIds("M") : [state.edition];
  return edIds.map(edId => {
    const ed = LEAGUE_DATA.M.editions[edId];
    return `
      <div class="section-header">
        <h2>Quadro Oficial do Draft &amp; Capitães — ${ed.name}</h2>
        <span>Ordem das escolhas e convidados</span>
      </div>
      <div class="grid-2">
        <div class="bref-card">
          <h3><span>Escolhas do Draft</span><span>Total: ${ed.draft.length} picks</span></h3>
          <div class="table-wrap">
            <table class="bref-table">
              <thead>
                <tr>
                  <th class="center">Pick</th>
                  <th class="center">Rodada</th>
                  <th class="left">Atleta</th>
                  <th class="left">Equipe</th>
                </tr>
              </thead>
              <tbody>
                ${ed.draft.map(d => `
                  <tr>
                    <td class="center"><strong>#${d.pick}</strong></td>
                    <td class="center">${d.round}ª</td>
                    <td class="left"><span class="player-link" onclick="openPlayerProfile('${d.player}')">${d.player}</span></td>
                    <td class="left"><span class="team-link" onclick="openTeamProfile('${d.team}', '${ed.id}')">${d.team}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bref-card">
          <h3><span>Capitães &amp; Não Draftados</span><span>Registros Oficiais</span></h3>
          <div class="table-wrap">
            <table class="bref-table">
              <thead>
                <tr>
                  <th class="left">Atleta</th>
                  <th class="left">Status</th>
                </tr>
              </thead>
              <tbody>
                ${ed.undrafted.map(u => `
                  <tr>
                    <td class="left"><span class="player-link" onclick="openPlayerProfile('${u.player}')">${u.player}</span></td>
                    <td class="left">${u.status}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function renderTeamProfile(teamName, edId) {
  const ed = LEAGUE_DATA[state.category].editions[edId];
  const standingIdx = ed.standings.findIndex(s => s.team === teamName);
  const standing = ed.standings[standingIdx];

  if (!standing) {
    state.selectedTeam = null;
    return render();
  }

  const pos = standingIdx + 1;
  const allEdStats = computeEditionStats(state.category, edId);
  const teamPlayers = allEdStats.filter(p => p.team === teamName);

  teamPlayers.sort((a, b) => {
    if (a.name === standing.captain) return -1;
    if (b.name === standing.captain) return 1;
    const pickA = (ed.draft || []).find(d => d.player === a.name)?.pick ?? 999;
    const pickB = (ed.draft || []).find(d => d.player === b.name)?.pick ?? 999;
    return pickA - pickB;
  });

  const teamAchievements = [];
  if (ed.champion === teamName) {
    teamAchievements.push({ code: `🏆 ${state.category === "F" ? "CAMPEÃ" : "CAMPEÃO"} (${ed.finalScore})`, gold: true });
  } else if (ed.runnerUp === teamName) {
    teamAchievements.push({ code: `🥈 VICE-CAMPEÃ(O)`, gold: false });
  } else if (ed.ongoing) {
    teamAchievements.push({ code: `⏳ ${standing.status.toUpperCase()}`, gold: false });
  } else {
    teamAchievements.push({ code: `🏅 ${pos}º LUGAR GERAL`, gold: false });
  }

  if (pos === 1) {
    teamAchievements.push({ code: `1º SEED (${standing.w}-${standing.l})`, gold: true });
  }

  if (ed.fmvp && teamPlayers.some(p => p.name === ed.fmvp)) {
    teamAchievements.push({ code: `⭐ FMVP: ${ed.fmvp}`, gold: true });
  }

  const teamGames = ed.games.filter(g => g.teamA === teamName || g.teamB === teamName);
  const logoSrc = getLogoPath(teamName);

  return `
    <div style="margin-bottom:10px;">
      <a onclick="state.selectedTeam=null;render();">← Voltar para ${ed.name}</a>
    </div>

    <div class="profile-header">
      <div class="profile-identity">
        <div class="logo-box">
          <img
            src="${logoSrc}"
            alt="Logo ${teamName}"
            onerror="this.style.display='none';this.nextElementSibling.style.display='block';"
          />
          <div class="photo-placeholder" style="display:none;">
            <strong>Sem Logo</strong><br/>
            <span style="font-size:9.5px;">logos/${slugify(teamName)}.jpeg</span>
          </div>
        </div>

        <div class="profile-bio">
          <h2>
            ${teamName}
            <span class="cat-badge">${ed.name.toUpperCase()}</span>
          </h2>
          <p style="margin-top:4px;">
            <strong>Capitã(o):</strong>
            <span class="player-link" onclick="openPlayerProfile('${standing.captain}')">${standing.captain}</span>
          </p>
          <p style="margin-top:2px;">
            <strong>Posição na Tabela:</strong> <strong>${pos}º Lugar</strong> (${standing.status})
          </p>
          <p style="margin-top:2px;">
            <strong>Campanha Regular:</strong> ${standing.w}V - ${standing.l}D (${standing.pct}) •
            <strong>Pontos Pró:</strong> ${standing.pf} •
            <strong>Pontos Contra:</strong> ${standing.pa} •
            <strong>Saldo:</strong> <strong style="color:${standing.diff.startsWith("+") ? "#137333" : "#b31412"};">${standing.diff}</strong>
          </p>
        </div>
      </div>

      <div class="profile-trophies">
        <h4>🏆 CONQUISTAS &amp; POSIÇÃO DA EQUIPE</h4>
        <div>
          ${teamAchievements.map(a => `
            <span class="award-link ${a.gold ? "gold" : ""}" onclick="navigateTo('overview', '${ed.id}')">
              ${a.code}
            </span>
          `).join("")}
        </div>
      </div>
    </div>

    <div class="section-header">
      <h2>Elenco &amp; Estatísticas Individuais — ${teamName}</h2>
      <span>Clique no atleta para abrir o perfil completo</span>
    </div>
    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="left">Atleta</th>
            <th class="left">Origem / Draft</th>
            <th class="center">J</th>
            <th>PTS/J</th>
            <th>REB/J</th>
            <th>AST/J</th>
            ${ed.hasAdvancedStats ? `<th>STL/J</th><th>BLK/J</th><th>TO/J</th>` : ""}
            <th>PTS</th>
            <th>REB</th>
            <th>AST</th>
          </tr>
        </thead>
        <tbody>
          ${teamPlayers.map(p => {
            const pickInfo = (ed.draft || []).find(d => d.player === p.name);
            const undInfo = (ed.undrafted || []).find(u => u.player === p.name);
            let originLabel = "Elenco";
            if (p.name === standing.captain) originLabel = "Capitã(o)";
            else if (pickInfo) originLabel = `Pick #${pickInfo.pick} (${pickInfo.round}ª Rd)`;
            else if (undInfo) originLabel = "Convidado(a)";

            return `
              <tr>
                <td class="left"><span class="player-link" onclick="openPlayerProfile('${p.name}')">${p.name}</span></td>
                <td class="left" style="color:#555;">${originLabel}</td>
                <td class="center">${p.g}</td>
                <td><strong>${p.ppg.toFixed(1)}</strong></td>
                <td>${p.rpg.toFixed(1)}</td>
                <td>${p.apg.toFixed(1)}</td>
                ${ed.hasAdvancedStats ? `
                  <td>${p.spg !== null ? p.spg.toFixed(1) : "—"}</td>
                  <td>${p.bpg !== null ? p.bpg.toFixed(1) : "—"}</td>
                  <td>${p.tpg !== null ? p.tpg.toFixed(1) : "—"}</td>
                ` : ""}
                <td>${p.pts}</td>
                <td>${p.reb}</td>
                <td>${p.ast}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>

    <div class="section-header">
      <h2>Partidas da Equipe na ${ed.name}</h2>
      <span>Clique no placar para abrir o Box Score completo</span>
    </div>
    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="left">Data</th>
            <th class="left">Fase</th>
            <th class="left">Adversário</th>
            <th class="center">Resultado / Box Score</th>
          </tr>
        </thead>
        <tbody>
          ${teamGames.map(g => {
            const isTeamA = g.teamA === teamName;
            const opp = isTeamA ? g.teamB : g.teamA;
            if (g.upcoming) {
              return `
                <tr>
                  <td class="left">${g.date}</td>
                  <td class="left">${g.stage}</td>
                  <td class="left"><span class="team-link" onclick="openTeamProfile('${opp}', '${ed.id}')">${opp}</span></td>
                  <td class="center" style="color:#777;">A disputar</td>
                </tr>
              `;
            }
            const scoreFor = isTeamA ? g.scoreA : g.scoreB;
            const scoreAgainst = isTeamA ? g.scoreB : g.scoreA;
            const won = scoreFor > scoreAgainst;
            return `
              <tr class="${g.isPlayoff ? "highlight-row" : ""}">
                <td class="left">${g.date}</td>
                <td class="left">${g.stage}</td>
                <td class="left"><span class="team-link" onclick="openTeamProfile('${opp}', '${ed.id}')">${opp}</span></td>
                <td class="center">
                  <span class="game-link" style="color:${won ? "#137333" : "#b31412"};" onclick="openGameBoxScore('${ed.id}', '${g.id}')">
                    ${won ? "V" : "D"} (${scoreFor} x ${scoreAgainst}) ↗
                  </span>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderPlayerProfile(playerName) {
  const careerList = computeCareerStats(state.category);
  const player = careerList.find(p => p.name === playerName);
  if (!player) {
    state.selectedPlayer = null;
    return render();
  }

  const allTimeHighs = computeCategoryAllTimeHighs(state.category);
  const aliases = PLAYER_ALIASES[player.name];
  const draftHistory = getDraftHistory(state.category, player.name);
  const validGames = player.gamesLog.filter(g => !g.dnp && !g.sub);

  let highPts = { val: 0, label: "—", gameId: null, edId: null };
  let highReb = { val: 0, label: "—", gameId: null, edId: null };
  let highAst = { val: 0, label: "—", gameId: null, edId: null };
  let highStl = { val: null, label: "—", gameId: null, edId: null };
  let highBlk = { val: null, label: "—", gameId: null, edId: null };
  let highGmsc = { val: 0, label: "—", gameId: null, edId: null };
  let doubleDoubles = 0;
  let tripleDoubles = 0;

  validGames.forEach(g => {
    const lbl = `${g.date} vs ${g.opp}`;
    if (g.pts >= highPts.val) highPts = { val: g.pts, label: lbl, gameId: g.gameId, edId: g.edId };
    if (g.reb >= highReb.val) highReb = { val: g.reb, label: lbl, gameId: g.gameId, edId: g.edId };
    if (g.ast >= highAst.val) highAst = { val: g.ast, label: lbl, gameId: g.gameId, edId: g.edId };
    if (g.stl !== null && (highStl.val === null || g.stl >= highStl.val)) highStl = { val: g.stl, label: lbl, gameId: g.gameId, edId: g.edId };
    if (g.blk !== null && (highBlk.val === null || g.blk >= highBlk.val)) highBlk = { val: g.blk, label: lbl, gameId: g.gameId, edId: g.edId };
    if (g.gmsc >= highGmsc.val) highGmsc = { val: g.gmsc, label: lbl, gameId: g.gameId, edId: g.edId };

    const catsOver10 = [g.pts, g.reb, g.ast, g.stl || 0, g.blk || 0].filter(v => v >= 10).length;
    if (catsOver10 >= 2) doubleDoubles += 1;
    if (catsOver10 >= 3) tripleDoubles += 1;
  });

  const isAllTimePts = highPts.val > 0 && highPts.val === allTimeHighs.pts;
  const isAllTimeReb = highReb.val > 0 && highReb.val === allTimeHighs.reb;
  const isAllTimeAst = highAst.val > 0 && highAst.val === allTimeHighs.ast;
  const isAllTimeStl = highStl.val !== null && highStl.val > 0 && highStl.val === allTimeHighs.stl;
  const isAllTimeBlk = highBlk.val !== null && highBlk.val > 0 && highBlk.val === allTimeHighs.blk;
  const isAllTimeGmsc = highGmsc.val > 0 && highGmsc.val === allTimeHighs.gmsc;
  const isAllTimeDd = doubleDoubles > 0 && doubleDoubles === allTimeHighs.dd;
  const isAllTimeTd = tripleDoubles > 0 && tripleDoubles === allTimeHighs.td;

  const allTimeBadge = `<span style="margin-left:6px;font-size:10px;color:#9e6b00;font-weight:800;">★ MAIOR DA HISTÓRIA</span>`;

  const renderNotableLink = (rec, isRecord = false) => {
    const linkHtml = (!rec.gameId || !rec.edId)
      ? rec.label
      : `<span class="game-link" onclick="openGameBoxScore('${rec.edId}', '${rec.gameId}')">${rec.label} ↗</span>`;
    return `${linkHtml}${isRecord ? allTimeBadge : ""}`;
  };

  const photoSrc = getPhotoPath(player.name);

  return `
    <div style="margin-bottom:10px;">
      <a onclick="state.selectedPlayer=null;render();">← Voltar para ${state.edition === "career" ? "Carreira" : LEAGUE_DATA[state.category].editions[state.edition].name}</a>
    </div>

    <div class="profile-header">
      <div class="profile-identity">
        <div class="photo-box">
          <img
            src="${photoSrc}"
            alt="${player.name}"
            onerror="this.style.display='none';this.nextElementSibling.style.display='block';"
          />
          <div class="photo-placeholder" style="display:none;">
            <strong>Sem Foto</strong>
          </div>
        </div>

        <div class="profile-bio">
          <h2>
            ${player.name}
            <span class="cat-badge">${state.category === "M" ? "MASCULINO" : "FEMININO"}</span>
          </h2>
          ${aliases ? `<p style="color:#555;font-style:italic;">Também registrado como: ${aliases.join(", ")}</p>` : ""}
          <p style="margin-top:4px;"><strong>Equipes na Carreira:</strong> ${renderTeamLinksHtml(player.team)}</p>
          ${draftHistory.length > 0 ? `
            <div class="draft-history-list">
              <strong>Histórico de Draft:</strong>
              ${draftHistory.map(item => `<div>${item}</div>`).join("")}
            </div>
          ` : ""}
        </div>
      </div>

      <div class="profile-trophies">
        <h4>🏆 CONQUISTAS &amp; MENÇÕES TOP 5</h4>
        ${player.allAwards.length === 0 ? `<p style="font-size:11.5px;color:#666;">Nenhuma premiação Top 5 registrada até o momento.</p>` : `
          <div>
            ${player.allAwards.map(a => `
              <span class="award-link ${a.gold ? "gold" : ""}" onclick="navigateTo('overview', '${a.edId}', 'awardsSection')">
                ${a.edLabel}: ${a.code}
              </span>
            `).join("")}
          </div>
        `}
      </div>
    </div>

    <div class="section-header">
      <h2>Regular Season — Por Edição &amp; Carreira</h2>
      <span>Equipes e Awards clicáveis</span>
    </div>
    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="left">Season</th>
            <th class="left">Team</th>
            <th class="center">G</th>
            <th>PTS/G</th>
            <th>REB/G</th>
            <th>AST/G</th>
            <th>STL/G</th>
            <th>BLK/G</th>
            <th>TO/G</th>
            <th>PTS</th>
            <th>REB</th>
            <th>AST</th>
            <th class="left">Awards</th>
          </tr>
        </thead>
        <tbody>
          ${player.seasons.filter(s => s.g > 0).map(s => `
            <tr>
              <td class="left"><a onclick="navigateTo('overview', '${s.edId}')">${s.edName}</a></td>
              <td class="left">${renderTeamLinksHtml(s.team, s.edId)}</td>
              <td class="center">${s.g}</td>
              <td><strong>${s.ppg.toFixed(1)}</strong></td>
              <td>${s.rpg.toFixed(1)}</td>
              <td>${s.apg.toFixed(1)}</td>
              <td>${s.spg !== null ? s.spg.toFixed(1) : "—"}</td>
              <td>${s.bpg !== null ? s.bpg.toFixed(1) : "—"}</td>
              <td>${s.tpg !== null ? s.tpg.toFixed(1) : "—"}</td>
              <td>${s.pts}</td>
              <td>${s.reb}</td>
              <td>${s.ast}</td>
              <td class="left">
                ${s.awardsList.length === 0 ? "—" : s.awardsList.map(a => `
                  <span class="award-link ${a.gold ? "gold" : ""}" onclick="navigateTo('overview', '${a.edId}', 'awardsSection')">${a.code}</span>
                `).join("")}
              </td>
            </tr>
          `).join("")}
          <tr class="career-row">
            <td class="left">Career</td>
            <td class="left">${player.seasons.filter(s => s.g > 0).length} Edições</td>
            <td class="center">${player.g}</td>
            <td>${player.ppg.toFixed(1)}</td>
            <td>${player.rpg.toFixed(1)}</td>
            <td>${player.apg.toFixed(1)}</td>
            <td>${player.spg !== null ? player.spg.toFixed(1) : "—"}</td>
            <td>${player.bpg !== null ? player.bpg.toFixed(1) : "—"}</td>
            <td>${player.tpg !== null ? player.tpg.toFixed(1) : "—"}</td>
            <td>${player.pts}</td>
            <td>${player.reb}</td>
            <td>${player.ast}</td>
            <td class="left">—</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="stathead-title">⚡ STATHEAD <span>Insights (Recordes &amp; Jogos Notáveis)</span></div>
    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="left">Highlight</th>
            <th>Recorde</th>
            <th class="left">Partida / Contexto (Clique para abrir súmula)</th>
          </tr>
        </thead>
        <tbody>
          <tr class="${isAllTimePts ? "highlight-row" : ""}">
            <td class="left"><strong>Career high, Points</strong></td>
            <td><strong>${highPts.val}</strong></td>
            <td class="left">${renderNotableLink(highPts, isAllTimePts)}</td>
          </tr>
          <tr class="${isAllTimeReb ? "highlight-row" : ""}">
            <td class="left"><strong>Career high, Rebounds</strong></td>
            <td><strong>${highReb.val}</strong></td>
            <td class="left">${renderNotableLink(highReb, isAllTimeReb)}</td>
          </tr>
          <tr class="${isAllTimeAst ? "highlight-row" : ""}">
            <td class="left"><strong>Career high, Assists</strong></td>
            <td><strong>${highAst.val}</strong></td>
            <td class="left">${renderNotableLink(highAst, isAllTimeAst)}</td>
          </tr>
          <tr class="${isAllTimeStl ? "highlight-row" : ""}">
            <td class="left"><strong>Career high, Steals (Ed. 3+)</strong></td>
            <td><strong>${highStl.val ?? "—"}</strong></td>
            <td class="left">${renderNotableLink(highStl, isAllTimeStl)}</td>
          </tr>
          <tr class="${isAllTimeBlk ? "highlight-row" : ""}">
            <td class="left"><strong>Career high, Blocks (Ed. 3+)</strong></td>
            <td><strong>${highBlk.val ?? "—"}</strong></td>
            <td class="left">${renderNotableLink(highBlk, isAllTimeBlk)}</td>
          </tr>
          <tr class="${isAllTimeGmsc ? "highlight-row" : ""}">
            <td class="left"><strong>Career high, Game Score</strong></td>
            <td><strong>${highGmsc.val}</strong></td>
            <td class="left">${renderNotableLink(highGmsc, isAllTimeGmsc)}</td>
          </tr>
          <tr class="${isAllTimeDd ? "highlight-row" : ""}">
            <td class="left"><strong>Double-Doubles</strong></td>
            <td><strong>${doubleDoubles}</strong></td>
            <td class="left">Carreira (Jogos oficiais)${isAllTimeDd ? allTimeBadge : ""}</td>
          </tr>
          <tr class="${isAllTimeTd ? "highlight-row" : ""}">
            <td class="left"><strong>Triple-Doubles</strong></td>
            <td><strong>${tripleDoubles}</strong></td>
            <td class="left">Carreira (Jogos oficiais)${isAllTimeTd ? allTimeBadge : ""}</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${player.pg > 0 ? `
      <div class="section-header">
        <h2>Playoffs / Finais — Contabilizados Separadamente</h2>
        <span>Não alteram médias da temporada regular</span>
      </div>
      <div class="table-wrap">
        <table class="bref-table">
          <thead>
            <tr>
              <th class="left">Season</th>
              <th class="left">Team</th>
              <th class="center">G</th>
              <th>PTS/G</th>
              <th>REB/G</th>
              <th>AST/G</th>
              <th>PTS</th>
              <th>REB</th>
              <th>AST</th>
            </tr>
          </thead>
          <tbody>
            ${player.seasons.filter(s => s.pg > 0).map(s => `
              <tr>
                <td class="left">${s.edName}</td>
                <td class="left">${renderTeamLinksHtml(s.team, s.edId)}</td>
                <td class="center">${s.pg}</td>
                <td><strong>${s.pPpg.toFixed(1)}</strong></td>
                <td>${s.pRpg.toFixed(1)}</td>
                <td>${s.pApg.toFixed(1)}</td>
                <td>${s.pPts}</td>
                <td>${s.pReb}</td>
                <td>${s.pAst}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    ` : ""}

    <div class="section-header">
      <h2>Game Log — Histórico Completo de Partidas</h2>
      <span>Clique no placar ou nas equipes para abrir o Box Score / Perfil</span>
    </div>
    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="left">Edição</th>
            <th class="left">Data</th>
            <th class="left">Fase</th>
            <th class="left">Equipe</th>
            <th class="left">Adversário</th>
            <th class="center">Placar</th>
            <th>PTS</th>
            <th>REB</th>
            <th>AST</th>
            <th>STL</th>
            <th>BLK</th>
            <th>TO</th>
            <th>GmSc</th>
          </tr>
        </thead>
        <tbody>
          ${player.gamesLog.map(g => g.dnp ? `
            <tr>
              <td class="left">${g.edName}</td>
              <td class="left">${g.date}</td>
              <td class="left">${g.stage}</td>
              <td class="left">${renderTeamLinksHtml(g.team, g.edId)}</td>
              <td class="left">${renderTeamLinksHtml(g.opp, g.edId)}</td>
              <td class="center"><span class="game-link" onclick="openGameBoxScore('${g.edId}', '${g.gameId}')">${g.result}</span></td>
              <td colspan="7" class="center" style="color:#888;">DNP</td>
            </tr>
          ` : `
            <tr class="${g.potg ? "highlight-row" : ""}">
              <td class="left">${g.edName}</td>
              <td class="left">${g.date}</td>
              <td class="left">${g.stage}</td>
              <td class="left">${renderTeamLinksHtml(g.team, g.edId)} ${g.sub ? "(sub)" : ""}</td>
              <td class="left">${renderTeamLinksHtml(g.opp, g.edId)}</td>
              <td class="center"><span class="game-link" onclick="openGameBoxScore('${g.edId}', '${g.gameId}')">${g.result}</span></td>
              <td><strong>${g.pts}</strong></td>
              <td>${g.reb}${g.estimated ? "*" : ""}</td>
              <td>${g.ast}${g.estimated ? "*" : ""}</td>
              <td>${g.stl ?? "—"}</td>
              <td>${g.blk ?? "—"}</td>
              <td>${g.to ?? "—"}</td>
              <td>${g.gmsc}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function render() {
  const container = document.getElementById("appContent");

  if (state.selectedTeam) {
    container.innerHTML = renderTeamProfile(state.selectedTeam, state.selectedTeamEd);
    return;
  }

  if (state.selectedPlayer) {
    container.innerHTML = renderPlayerProfile(state.selectedPlayer);
    return;
  }

  switch (state.tab) {
    case "overview":
      container.innerHTML = renderOverview();
      break;
    case "stats":
      container.innerHTML = renderStatsTable();
      break;
    case "games":
      container.innerHTML = renderGames();
      break;
    case "draft":
      container.innerHTML = renderDraft();
      break;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  render();
});