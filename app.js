let state = {
  category: "M",
  edition: "ed3",
  tab: "overview",
  statsMode: "perGame",
  playoffMode: "avg",
  sortCol: "ppg",
  sortAsc: false,
  selectedPlayer: null,
  selectedTeam: null,
  selectedTeamEd: null,
  expandedGames: {},
  expandedRecordCats: {},
  recordsStage: "regular",
  recordsGroup: "athletes",
  recordsSearch: ""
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

function parseDiff(diffStr) {
  if (!diffStr) return 0;
  const cleaned = String(diffStr).replace("+", "").trim();
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

function getEditionIds(category) {
  return Object.keys(LEAGUE_DATA[category].editions);
}

function getTeamRank(editionObj, teamName) {
  const idx = editionObj.standings.findIndex(s => s.team === teamName);
  return idx === -1 ? 99 : idx + 1;
}

function getTeamColor(teamName, edId = null) {
  if (teamName === "Los Larpers") return "#f4cccc";
  if (teamName === "La Grand Combinacion") return "#d9ead3";

  const edIds = edId ? [edId] : [...getEditionIds(state.category)].reverse();
  for (const id of edIds) {
    const ed = LEAGUE_DATA[state.category]?.editions?.[id];
    const found = ed?.standings?.find(s => s.team === teamName);
    if (found?.color) return found.color;
  }
  return "#f1f3f4";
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

    const allActiveEntries = [...(game.boxA || []), ...(game.boxB || [])].filter(e => !e.dnp && !e.sub);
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
        if (entry.sub) return;
        ensurePlayer(entry.player, teamName);
        const p = map[entry.player];
        if (teamName) p.team = teamName;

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
          gmsc, sub: false, estimated: !!entry.estimated,
          potg: isPotg, isPlayoff: !!game.isPlayoff
        });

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
      awardsList: [],
      wonTitles: []
    };
  });

  const rankTotalStat = (totalKey, codePrefix) => {
    const sorted = [...list]
      .filter(p => (p[totalKey] || 0) > 0)
      .sort((a, b) => (b[totalKey] - a[totalKey]) || (a.teamRank - b.teamRank));
    sorted.slice(0, 5).forEach((p, idx) => {
      const isWinner = idx === 0;
      p.awardsList.push({
        code: `${codePrefix}-${idx + 1}`,
        gold: isWinner,
        edId,
        type: codePrefix,
        isWinner
      });
      if (isWinner) {
        p.wonTitles.push({ title: codePrefix, edId, edLabel: edId.toUpperCase() });
      }
    });
  };

  rankTotalStat("pts", "PTS");
  rankTotalStat("reb", "REB");
  rankTotalStat("ast", "AST");
  if (ed.hasAdvancedStats) {
    rankTotalStat("stl", "STL");
    rankTotalStat("blk", "BLK");
  }

  ["MVP", "DPOC", "MIP"].forEach(cat => {
    const arr = ed.awards?.[cat] || [];
    let rankCounter = 0;
    arr.slice(0, 5).forEach((item, idx) => {
      if (idx === 1 && item.desc && item.desc.toLowerCase().includes("prêmio duplo")) {
        rankCounter = 1;
      } else {
        rankCounter += 1;
      }
      const isWinner = rankCounter === 1;
      const target = list.find(x => x.name === item.player);
      if (target) {
        target.awardsList.push({
          code: `${cat}-${rankCounter}`,
          gold: isWinner,
          edId,
          type: cat,
          isWinner
        });
        if (isWinner) {
          target.wonTitles.push({ title: cat, edId, edLabel: edId.toUpperCase() });
        }
      }
    });
  });

  (ed.awards?.LVP || []).slice(0, 5).forEach((item, idx) => {
    const isWinner = idx === 0;
    const target = list.find(x => x.name === item.player);
    if (target) {
      target.awardsList.push({
        code: `LVP-${idx + 1}`,
        gold: false,
        edId,
        type: "LVP",
        isWinner
      });
      if (isWinner) {
        target.wonTitles.push({ title: "LVP", edId, edLabel: edId.toUpperCase() });
      }
    }
  });

  list.forEach(p => {
    if (p.team === ed.champion) {
      p.awardsList.unshift({ code: "CHAMP", gold: true, edId, type: "CHAMP", isWinner: true });
      p.wonTitles.unshift({ title: "CHAMP", edId, edLabel: edId.toUpperCase() });
    }
    if (category === "M" && ed.fmvp && p.name === ed.fmvp) {
      p.awardsList.unshift({ code: "FMVP", gold: true, edId, type: "FMVP", isWinner: true });
      p.wonTitles.unshift({ title: "FMVP", edId, edLabel: edId.toUpperCase() });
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
          allAwards: [],
          wonTitles: []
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
      p.wonTitles.forEach(w => c.wonTitles.push(w));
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

  if (tab === "games" && scrollTarget && scrollTarget.startsWith("game-")) {
    const gid = scrollTarget.replace("game-", "");
    state.expandedGames[gid] = true;
  }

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

function toggleGameBox(gameId) {
  state.expandedGames[gameId] = !state.expandedGames[gameId];
  const card = document.getElementById(`game-${gameId}`);
  if (card) {
    card.classList.toggle("expanded", !!state.expandedGames[gameId]);
    const btn = card.querySelector(".toggle-box-btn");
    if (btn) {
      btn.textContent = state.expandedGames[gameId] ? "Ocultar Box Score ▲" : "Ver Box Score ▼";
    }
  }
}

function toggleRecordCategory(catId) {
  state.expandedRecordCats[catId] = !state.expandedRecordCats[catId];
  render();
}

function openGameBoxScore(edId, gameId) {
  state.expandedGames[gameId] = true;
  navigateTo("games", edId, `game-${gameId}`);
}

function openPlayerProfile(playerName) {
  const canonicalName = PLAYER_ALIASES[playerName]
    ? playerName
    : (Object.keys(PLAYER_ALIASES).find(k => PLAYER_ALIASES[k].includes(playerName)) || playerName);
  state.selectedPlayer = canonicalName;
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

function renderTotalLeadersCard(title, unit, list, totalKey, avgKey, edId = null) {
  const ranked = [...list]
    .filter(p => (p[totalKey] || 0) > 0)
    .sort((a, b) => (b[totalKey] - a[totalKey]) || ((a.teamRank || 99) - (b.teamRank || 99)))
    .slice(0, 5);

  return `
    <div class="bref-card">
      <h3><span>${title}</span><span style="color:#777;font-size:11px;">${unit}</span></h3>
      ${ranked.length === 0 ? `<p style="color:#666;padding:6px 0;">Nenhum registro ainda.</p>` : ranked.map((p, i) => {
        const avgVal = avgKey && p[avgKey] !== null && p[avgKey] !== undefined
          ? ` <span style="color:#666;font-size:10.5px;">(${Number(p[avgKey]).toFixed(1)}/J)</span>`
          : "";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 4px;border-bottom:1px solid #f0f0f0;${i === 0 ? "background:#fffdf0;" : ""}">
            <span>${i + 1}. <span class="player-link" onclick="openPlayerProfile('${p.name}')">${p.name}</span> <span style="color:#666;font-size:11px;">(${renderTeamLinksHtml(p.team, edId)})</span></span>
            <span><strong>${p[totalKey]}</strong>${avgVal}</span>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function getAwardWinners(awardArr) {
  if (!awardArr || !awardArr.length) return [];
  const winners = [awardArr[0]];
  if (awardArr[1] && awardArr[1].desc && awardArr[1].desc.toLowerCase().includes("prêmio duplo")) {
    winners.push(awardArr[1]);
  }
  return winners;
}

function renderOverview() {
  if (state.edition === "career") {
    const career = computeCareerStats(state.category);
    return `
      <div class="section-header">
        <h2>Líderes Históricos por Total — ${state.category === "M" ? "Masculino" : "Feminino"}</h2>
        <span>Decididos pelo volume total acumulado na carreira</span>
      </div>
      <div class="grid-3">
        ${renderTotalLeadersCard("Maior Pontuador (Total)", "PTS", career, "pts", "ppg")}
        ${renderTotalLeadersCard("Maior Reboteiro(a) (Total)", "REB", career, "reb", "rpg")}
        ${renderTotalLeadersCard("Maior Assistente (Total)", "AST", career, "ast", "apg")}
      </div>
      <div class="grid-3">
        ${renderTotalLeadersCard("Mais Roubos de Bola (Total)", "STL", career, "stl", "spg")}
        ${renderTotalLeadersCard("Mais Tocos / Blocks (Total)", "BLK", career, "blk", "bpg")}
        ${renderTotalLeadersCard("Mais Jogos Disputados", "J", career, "g", null)}
      </div>
    `;
  }

  const ed = LEAGUE_DATA[state.category].editions[state.edition];
  const stats = computeEditionStats(state.category, state.edition);
  const ptsLeader = [...stats].filter(p => p.pts > 0).sort((a, b) => (b.pts - a.pts) || (a.teamRank - b.teamRank))[0];
  const rebLeader = [...stats].filter(p => p.reb > 0).sort((a, b) => (b.reb - a.reb) || (a.teamRank - b.teamRank))[0];

  let heroKpis = "";
  if (ed.ongoing) {
    heroKpis = `
      <div class="kpi-card">
        <div class="kpi-label">LÍDER EM PONTOS TOTAIS</div>
        <div class="kpi-value">${ptsLeader ? `<span class="player-link" onclick="openPlayerProfile('${ptsLeader.name}')">${ptsLeader.name}</span>` : "—"}</div>
        <div class="kpi-sub">${ptsLeader ? `${ptsLeader.pts} PTS (${ptsLeader.ppg.toFixed(1)} PPG)` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">LÍDER EM REBOTES TOTAIS</div>
        <div class="kpi-value">${rebLeader ? `<span class="player-link" onclick="openPlayerProfile('${rebLeader.name}')">${rebLeader.name}</span>` : "—"}</div>
        <div class="kpi-sub">${rebLeader ? `${rebLeader.reb} REB (${rebLeader.rpg.toFixed(1)} RPG)` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">PREMIAÇÕES DA ${ed.name.split(" ")[0].toUpperCase()} ${ed.id.replace("ed", "")}</div>
        <div class="kpi-value">A definir após Final</div>
        <div class="kpi-sub">${ed.fmvpNote || ""}</div>
      </div>
    `;
  } else {
    const mvpWinners = getAwardWinners(ed.awards?.MVP);
    const dpocWinners = getAwardWinners(ed.awards?.DPOC);
    const mipWinners = getAwardWinners(ed.awards?.MIP);
    const lvpWinners = getAwardWinners(ed.awards?.LVP);

    const renderDualOrSingleNames = winners => winners
      .map(w => `<span class="player-link" onclick="openPlayerProfile('${w.player}')">${w.player}</span>`)
      .join(" &amp; ");

    const renderDualOrSingleSub = winners => {
      if (winners.length > 1) {
        return winners
          .map(w => `${w.player}: ${w.desc.split("•")[1]?.trim() || w.desc}`)
          .join("<br/>");
      }
      return winners[0].desc.split("•")[1]?.trim() || winners[0].desc;
    };

    heroKpis = `
      ${mvpWinners.length ? `
        <div class="kpi-card">
          <div class="kpi-label">MVP DA TEMPORADA</div>
          <div class="kpi-value">${renderDualOrSingleNames(mvpWinners)}</div>
          <div class="kpi-sub">${renderDualOrSingleSub(mvpWinners)}</div>
        </div>
      ` : ""}
      ${dpocWinners.length ? `
        <div class="kpi-card">
          <div class="kpi-label">DEFENSOR(A) DA COPA — DPOC</div>
          <div class="kpi-value">${renderDualOrSingleNames(dpocWinners)}</div>
          <div class="kpi-sub">${renderDualOrSingleSub(dpocWinners)}</div>
        </div>
      ` : ""}
      ${state.category === "M" && ed.fmvp ? `
        <div class="kpi-card">
          <div class="kpi-label">MVP DAS FINAIS</div>
          <div class="kpi-value"><span class="player-link" onclick="openPlayerProfile('${ed.fmvp}')">${ed.fmvp}</span></div>
          <div class="kpi-sub">${ed.fmvpNote || ""}</div>
        </div>
      ` : ""}
      ${mipWinners.length ? `
        <div class="kpi-card">
          <div class="kpi-label">MAIOR EVOLUÇÃO (MIP)</div>
          <div class="kpi-value">${renderDualOrSingleNames(mipWinners)}</div>
          <div class="kpi-sub">${renderDualOrSingleSub(mipWinners)}</div>
        </div>
      ` : ""}
      ${lvpWinners.length ? `
        <div class="kpi-card">
          <div class="kpi-label">LVP (LESS VALUABLE)</div>
          <div class="kpi-value">${renderDualOrSingleNames(lvpWinners)}</div>
          <div class="kpi-sub">${renderDualOrSingleSub(lvpWinners)}</div>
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
          <h2>Próximos Jogos</h2>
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
      </div>
    `;
  } else {
    const champColor = getTeamColor(ed.champion, ed.id);
    const runnerColor = getTeamColor(ed.runnerUp, ed.id);
    rightSideHtml = `
      <div>
        <div class="section-header" style="margin-top:0;">
          <h2>${state.category === "F" ? "Série MD3 — Decisão" : "Playoffs — Final"}</h2>
          <span>${ed.finalScore}</span>
        </div>
        <div class="match-box">
          <div class="match-box-label">RESULTADO DA DECISÃO</div>
          <div class="final-row winner" style="background:${champColor};border-color:rgba(0,0,0,0.14);">
            <span><span class="team-link" onclick="openTeamProfile('${ed.champion}', '${ed.id}')">${ed.champion}</span> <span class="champ-tag">${state.category === "F" ? "CAMPEÃ" : "CAMPEÃO"}</span></span>
            <span style="font-size:15px;">${ed.finalScoreA}</span>
          </div>
          <div class="final-row loser" style="background:${runnerColor};border-color:rgba(0,0,0,0.14);">
            <span><span class="team-link" onclick="openTeamProfile('${ed.runnerUp}', '${ed.id}')">${ed.runnerUp}</span> <span style="font-size:11px;color:#555;">(Vice)</span></span>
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
    DPOC: { title: "🛡️ Defensor(a) da Copa — DPOC (Top 5)", headClass: "award-head-dpoy", badge: "1º LUGAR", isLvp: false },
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
          <h2>Classificação — ${state.category === "F" ? "Série Melhor de 3" : "Fase de Grupos"}</h2>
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
                  <td class="left"><span class="team-pill" style="background:${getTeamColor(s.team, ed.id)};" onclick="openTeamProfile('${s.team}', '${ed.id}')">${s.team}</span></td>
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
      <h2>Líderes Estatísticos (Decididos pelo Total)</h2>
      <span>Ordenação por total acumulado na edição</span>
    </div>
    <div class="grid-3">
      ${renderTotalLeadersCard("Cestinha (Total de Pontos)", "PTS", stats, "pts", "ppg", ed.id)}
      ${renderTotalLeadersCard("Reboteiro(a) (Total de Rebotes)", "REB", stats, "reb", "rpg", ed.id)}
      ${renderTotalLeadersCard("Assistências (Total)", "AST", stats, "ast", "apg", ed.id)}
    </div>
    ${ed.hasAdvancedStats ? `
      <div class="grid-3">
        ${renderTotalLeadersCard("Roubos de Bola (Total)", "STL", stats, "stl", "spg", ed.id)}
        ${renderTotalLeadersCard("Tocos / Blocks (Total)", "BLK", stats, "blk", "bpg", ed.id)}
        ${renderTotalLeadersCard("Mais Jogos Disputados", "J", stats, "g", null, ed.id)}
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
          let rankCounter = 0;
          return `
            <div class="award-card">
              <div class="award-card-head ${cfg.headClass}">${cfg.title}</div>
              ${ed.awards[k].map((item, idx) => {
                if (idx === 1 && item.desc && item.desc.toLowerCase().includes("prêmio duplo")) {
                  rankCounter = 1;
                } else {
                  rankCounter += 1;
                }
                const isFirstPlace = rankCounter === 1;
                return `
                  <div class="award-row ${isFirstPlace ? "first" : ""}">
                    <div class="award-row-top">
                      <span>${rankCounter}º. <span class="player-link" onclick="openPlayerProfile('${item.player}')">${item.player}</span></span>
                      ${isFirstPlace ? `<span class="winner-pill ${cfg.isLvp ? "lvp" : ""}">${cfg.badge}</span>` : ""}
                    </div>
                    <div class="award-desc">${item.desc}</div>
                  </div>
                `;
              }).join("")}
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
  const showPlayoffTotals = isPlayoff && state.playoffMode === "totals";

  const filtered = rawList.filter(p => (isPlayoff ? p.pg > 0 : p.g > 0));

  let sortField = state.sortCol;
  if (isPlayoff) {
    if (showPlayoffTotals) {
      if (state.sortCol === "rpg" || state.sortCol === "pRpg") sortField = "pReb";
      else if (state.sortCol === "apg" || state.sortCol === "pApg") sortField = "pAst";
      else if (state.sortCol === "g" || state.sortCol === "pg") sortField = "pg";
      else sortField = "pPts";
    } else {
      if (state.sortCol === "rpg" || state.sortCol === "pReb") sortField = "pRpg";
      else if (state.sortCol === "apg" || state.sortCol === "pApg") sortField = "pApg";
      else if (state.sortCol === "g" || state.sortCol === "pg") sortField = "pg";
      else sortField = "pPpg";
    }
  } else if (isTotals) {
    if (state.sortCol === "rpg" || state.sortCol === "reb") sortField = "reb";
    else if (state.sortCol === "apg" || state.sortCol === "ast") sortField = "ast";
    else if (state.sortCol === "spg" || state.sortCol === "stl") sortField = "stl";
    else if (state.sortCol === "bpg" || state.sortCol === "blk") sortField = "blk";
    else if (state.sortCol === "tpg" || state.sortCol === "to") sortField = "to";
    else if (state.sortCol === "g") sortField = "g";
    else sortField = "pts";
  } else {
    if (state.sortCol === "reb") sortField = "rpg";
    else if (state.sortCol === "ast") sortField = "apg";
    else if (state.sortCol === "stl") sortField = "spg";
    else if (state.sortCol === "blk") sortField = "bpg";
    else if (state.sortCol === "to") sortField = "tpg";
    else if (state.sortCol === "pts") sortField = "ppg";
  }

  filtered.sort((a, b) => {
    const va = a[sortField] ?? -1;
    const vb = b[sortField] ?? -1;
    if (typeof va === "string" && typeof vb === "string") {
      return state.sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    }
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
      ${isPlayoff ? `
        <button class="sub-tab-btn ${state.playoffMode === "avg" ? "active" : ""}" onclick="setPlayoffMode('avg')">Finais: Médias</button>
        <button class="sub-tab-btn ${state.playoffMode === "totals" ? "active" : ""}" onclick="setPlayoffMode('totals')">Finais: Totais</button>
      ` : ""}
    </div>

    <div class="table-wrap">
      <table class="bref-table">
        <thead>
          <tr>
            <th class="center">#</th>
            <th class="left" onclick="setSort('name')">Atleta</th>
            <th class="left">Equipe</th>
            <th class="center" onclick="setSort('g')">J</th>
            <th onclick="setSort('ppg')">${isPlayoff ? (showPlayoffTotals ? "PTS (Final)" : "PTS/J (Final)") : (isTotals ? "PTS" : "PTS/J")}</th>
            <th onclick="setSort('rpg')">${isPlayoff ? (showPlayoffTotals ? "REB (Final)" : "REB/J (Final)") : (isTotals ? "REB" : "REB/J")}</th>
            <th onclick="setSort('apg')">${isPlayoff ? (showPlayoffTotals ? "AST (Final)" : "AST/J (Final)") : (isTotals ? "AST" : "AST/J")}</th>
            ${showAdv && !isPlayoff ? `
              <th onclick="setSort('spg')">${isTotals ? "STL" : "STL/J"}</th>
              <th onclick="setSort('bpg')">${isTotals ? "BLK" : "BLK/J"}</th>
              <th onclick="setSort('tpg')">${isTotals ? "TO" : "TO/J"}</th>
            ` : ""}
            ${isPlayoff ? `
              <th>PTS Tot</th>
              <th>REB Tot</th>
              <th>AST Tot</th>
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
              <td><strong>${isPlayoff ? (showPlayoffTotals ? p.pPts : p.pPpg.toFixed(1)) : (isTotals ? p.pts : p.ppg.toFixed(1))}</strong></td>
              <td>${isPlayoff ? (showPlayoffTotals ? p.pReb : p.pRpg.toFixed(1)) : (isTotals ? p.reb : p.rpg.toFixed(1))}</td>
              <td>${isPlayoff ? (showPlayoffTotals ? p.pAst : p.pApg.toFixed(1)) : (isTotals ? p.ast : p.apg.toFixed(1))}</td>
              ${showAdv && !isPlayoff ? `
                <td>${isTotals ? p.stl : (p.spg !== null ? p.spg.toFixed(1) : "—")}</td>
                <td>${isTotals ? p.blk : (p.bpg !== null ? p.bpg.toFixed(1) : "—")}</td>
                <td>${isTotals ? p.to : (p.tpg !== null ? p.tpg.toFixed(1) : "—")}</td>
              ` : ""}
              ${isPlayoff ? `
                <td>${p.pPts}</td>
                <td>${p.pReb}</td>
                <td>${p.pAst}</td>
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

function setPlayoffMode(mode) {
  state.playoffMode = mode;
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
        <span>Jogos comprimidos • Clique em "Ver Box Score" para expandir</span>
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
                  <span style="color:#777;font-weight:400;">(A disputar)</span>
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

        const potgPlayers = allBoxEntries
          .filter(r => r.potg === true || (!hasExplicitPotg && calcGameScore(r) === topGmsc))
          .map(r => r.player);

        const isExpanded = !!state.expandedGames[g.id];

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
          <div class="game-card ${isExpanded ? "expanded" : ""}" id="game-${g.id}">
            <div class="game-scorebar">
              <span>${g.date} • ${g.stage}</span>
              <div class="game-scorebar-right">
                <span>
                  <span class="team-link" onclick="openTeamProfile('${g.teamA}', '${ed.id}')">${g.teamA}</span>
                  <strong>${g.scoreA} x ${g.scoreB}</strong>
                  <span class="team-link" onclick="openTeamProfile('${g.teamB}', '${ed.id}')">${g.teamB}</span>
                </span>
                ${potgPlayers.length ? `<span class="game-potg-hint">★ ${potgPlayers.join(", ")}</span>` : ""}
                <button type="button" class="toggle-box-btn" onclick="toggleGameBox('${g.id}')">
                  ${isExpanded ? "Ocultar Box Score ▲" : "Ver Box Score ▼"}
                </button>
              </div>
            </div>
            <div class="boxscore-collapse">
              <div class="boxscore-grid">
                ${renderBox(g.teamA, g.boxA)}
                ${renderBox(g.teamB, g.boxB)}
              </div>
            </div>
          </div>
        `;
      }).join("")}
    `;
  }).join("");
}

function setRecordsStage(stage) {
  state.recordsStage = stage;
  render();
}

function setRecordsGroup(group) {
  state.recordsGroup = group;
  render();
}

function computeRecordCategories(category, stage = "regular") {
  const edIds = getEditionIds(category);
  const useStageFilter = category === "M";
  const isFinals = useStageFilter && stage === "finals";
  const stageLabel = useStageFilter ? (isFinals ? "Finais" : "Fase de Grupos") : "Geral";

  const singleGameEntries = [];
  const editionAvgs = { ppg: [], rpg: [], apg: [], spg: [], bpg: [], tpg: [] };
  const editionMaxPts = [];
  const playerAgg = {};
  const teamGameEntries = [];
  const teamSeasonEntries = [];
  const teamCareerAgg = {};

  const ensureAgg = name => {
    if (!playerAgg[name]) {
      playerAgg[name] = {
        name,
        g: 0,
        wins: 0,
        pts: 0,
        reb: 0,
        ast: 0,
        stl: 0,
        blk: 0,
        to: 0,
        advG: 0,
        dd: 0,
        potg: 0,
        mvpTop5: 0,
        mvpWins: 0,
        dpocWins: 0,
        mipWins: 0,
        fmvpWins: 0,
        champWins: 0,
        lvpWins: 0,
        editionsSet: new Set()
      };
    }
    return playerAgg[name];
  };

  const ensureTeamCareer = team => {
    if (!teamCareerAgg[team]) {
      teamCareerAgg[team] = {
        team,
        w: 0,
        l: 0,
        pf: 0,
        pa: 0,
        diff: 0,
        edId: null
      };
    }
    return teamCareerAgg[team];
  };

  edIds.forEach(edId => {
    const ed = LEAGUE_DATA[category].editions[edId];
    const edPlayerTotals = {};

    (ed.awards?.MVP || []).slice(0, 5).forEach((item, idx) => {
      const agg = ensureAgg(item.player);
      agg.mvpTop5 += 1;
      const isDualWinner = idx === 1 && item.desc && item.desc.toLowerCase().includes("prêmio duplo");
      if (idx === 0 || isDualWinner) agg.mvpWins += 1;
    });

    (ed.awards?.DPOC || []).slice(0, 5).forEach((item, idx) => {
      const agg = ensureAgg(item.player);
      const isDualWinner = idx === 1 && item.desc && item.desc.toLowerCase().includes("prêmio duplo");
      if (idx === 0 || isDualWinner) agg.dpocWins += 1;
    });

    (ed.awards?.MIP || []).slice(0, 5).forEach((item, idx) => {
      const agg = ensureAgg(item.player);
      const isDualWinner = idx === 1 && item.desc && item.desc.toLowerCase().includes("prêmio duplo");
      if (idx === 0 || isDualWinner) agg.mipWins += 1;
    });

    (ed.awards?.LVP || []).slice(0, 5).forEach((item, idx) => {
      const agg = ensureAgg(item.player);
      if (idx === 0) agg.lvpWins += 1;
    });

    if (category === "M" && ed.fmvp) {
      const agg = ensureAgg(ed.fmvp);
      agg.fmvpWins += 1;
    }

    if (ed.champion) {
      const champPlayers = new Set();
      (ed.draft || []).filter(d => d.team === ed.champion).forEach(d => champPlayers.add(d.player));
      (ed.undrafted || []).filter(u => u.team === ed.champion).forEach(u => champPlayers.add(u.player));
      (ed.rosters || []).filter(r => r.team === ed.champion).forEach(r => r.players.forEach(p => champPlayers.add(p)));
      champPlayers.forEach(name => {
        const agg = ensureAgg(name);
        agg.champWins += 1;
      });
    }

    (ed.standings || []).forEach(s => {
      const tAgg = ensureTeamCareer(s.team);
      tAgg.w += s.w || 0;
      tAgg.l += s.l || 0;
      tAgg.pf += s.pf || 0;
      tAgg.pa += s.pa || 0;
      tAgg.diff += parseDiff(s.diff);
      if (!tAgg.edId) tAgg.edId = edId;

      teamSeasonEntries.push({
        team: s.team,
        edId,
        edName: ed.name,
        pf: s.pf || 0,
        pa: s.pa || 0,
        diff: parseDiff(s.diff),
        w: s.w || 0,
        l: s.l || 0
      });
    });

    ed.games.forEach(g => {
      if (g.upcoming) return;
      if (useStageFilter) {
        const matchesStage = isFinals ? !!g.isPlayoff : !g.isPlayoff;
        if (!matchesStage) return;
      }

      const allActive = [...(g.boxA || []), ...(g.boxB || [])].filter(e => !e.dnp && !e.sub);
      const hasExplicitPotg = allActive.some(e => e.potg === true);
      const bestGmscVal = allActive.length ? Math.max(...allActive.map(e => calcGameScore(e))) : -Infinity;

      teamGameEntries.push({
        team: g.teamA,
        opp: g.teamB,
        ptsFor: g.scoreA,
        ptsAgainst: g.scoreB,
        margin: g.scoreA - g.scoreB,
        totalPts: (g.scoreA || 0) + (g.scoreB || 0),
        date: g.date,
        edId,
        edName: ed.name,
        gameId: g.id
      });
      teamGameEntries.push({
        team: g.teamB,
        opp: g.teamA,
        ptsFor: g.scoreB,
        ptsAgainst: g.scoreA,
        margin: g.scoreB - g.scoreA,
        totalPts: (g.scoreA || 0) + (g.scoreB || 0),
        date: g.date,
        edId,
        edName: ed.name,
        gameId: g.id
      });

      const sides = [
        { box: g.boxA || [], team: g.teamA, opp: g.teamB, won: g.scoreA > g.scoreB },
        { box: g.boxB || [], team: g.teamB, opp: g.teamA, won: g.scoreB > g.scoreA }
      ];

      sides.forEach(side => {
        side.box.forEach(entry => {
          if (entry.dnp || entry.sub) return;

          const pts = entry.pts || 0;
          const reb = entry.reb || 0;
          const ast = entry.ast || 0;
          const stl = entry.stl || 0;
          const blk = entry.blk || 0;
          const to = entry.to || 0;
          const gmsc = calcGameScore(entry);
          const isPotg = entry.potg === true || (!hasExplicitPotg && allActive.length > 0 && gmsc === bestGmscVal);

          singleGameEntries.push({
            player: entry.player,
            team: side.team,
            opp: side.opp,
            date: g.date,
            stage: g.stage,
            edId,
            edName: ed.name,
            gameId: g.id,
            pts,
            reb,
            ast,
            stl,
            blk,
            to,
            gmsc
          });

          const agg = ensureAgg(entry.player);
          agg.g += 1;
          if (side.won) agg.wins += 1;
          agg.pts += pts;
          agg.reb += reb;
          agg.ast += ast;
          if (ed.hasAdvancedStats) {
            agg.advG += 1;
            agg.stl += stl;
            agg.blk += blk;
            agg.to += to;
          }
          agg.editionsSet.add(ed.name);
          if (isPotg) agg.potg += 1;

          const catsOver10 = [pts, reb, ast, stl, blk].filter(v => v >= 10).length;
          if (catsOver10 >= 2) agg.dd += 1;

          if (!edPlayerTotals[entry.player]) {
            edPlayerTotals[entry.player] = {
              player: entry.player,
              g: 0,
              advG: 0,
              pts: 0,
              reb: 0,
              ast: 0,
              stl: 0,
              blk: 0,
              to: 0
            };
          }
          edPlayerTotals[entry.player].g += 1;
          edPlayerTotals[entry.player].pts += pts;
          edPlayerTotals[entry.player].reb += reb;
          edPlayerTotals[entry.player].ast += ast;
          if (ed.hasAdvancedStats) {
            edPlayerTotals[entry.player].advG += 1;
            edPlayerTotals[entry.player].stl += stl;
            edPlayerTotals[entry.player].blk += blk;
            edPlayerTotals[entry.player].to += to;
          }
        });
      });
    });

    Object.values(edPlayerTotals).forEach(ep => {
      if (ep.g > 0) {
        const ppgVal = +(ep.pts / ep.g).toFixed(1);
        const rpgVal = +(ep.reb / ep.g).toFixed(1);
        const apgVal = +(ep.ast / ep.g).toFixed(1);

        if (ep.pts > 0) {
          editionAvgs.ppg.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: ppgVal,
            valueText: `${ppgVal.toFixed(1)} PPG`,
            detail: `${ed.name} • ${stageLabel} (${ep.pts} PTS em ${ep.g}J)`
          });
          editionMaxPts.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: ep.pts,
            valueText: `${ep.pts} PTS`,
            detail: `${ed.name} • ${stageLabel} (${ppgVal.toFixed(1)} PPG em ${ep.g}J)`
          });
        }

        if (ep.reb > 0) {
          editionAvgs.rpg.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: rpgVal,
            valueText: `${rpgVal.toFixed(1)} RPG`,
            detail: `${ed.name} • ${stageLabel} (${ep.reb} REB em ${ep.g}J)`
          });
        }

        if (ep.ast > 0) {
          editionAvgs.apg.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: apgVal,
            valueText: `${apgVal.toFixed(1)} APG`,
            detail: `${ed.name} • ${stageLabel} (${ep.ast} AST em ${ep.g}J)`
          });
        }
      }

      if (ep.advG > 0) {
        const spgVal = +(ep.stl / ep.advG).toFixed(1);
        const bpgVal = +(ep.blk / ep.advG).toFixed(1);
        const tpgVal = +(ep.to / ep.advG).toFixed(1);

        if (ep.stl > 0) {
          editionAvgs.spg.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: spgVal,
            valueText: `${spgVal.toFixed(1)} SPG`,
            detail: `${ed.name} • ${stageLabel} (${ep.stl} STL em ${ep.advG}J)`
          });
        }
        if (ep.blk > 0) {
          editionAvgs.bpg.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: bpgVal,
            valueText: `${bpgVal.toFixed(1)} BPG`,
            detail: `${ed.name} • ${stageLabel} (${ep.blk} BLK em ${ep.advG}J)`
          });
        }
        if (ep.to > 0) {
          editionAvgs.tpg.push({
            holder: ep.player,
            edId,
            gameId: null,
            valNum: tpgVal,
            valueText: `${tpgVal.toFixed(1)} TPG`,
            detail: `${ed.name} • ${stageLabel} (${ep.to} TO em ${ep.advG}J)`
          });
        }
      }
    });
  });

  const blocks = [];

  const addSingleGamePlayerBlock = (id, title, metricKey, suffix, onlyAdv = false) => {
    const pool = onlyAdv
      ? singleGameEntries.filter(e => LEAGUE_DATA[category].editions[e.edId]?.hasAdvancedStats)
      : singleGameEntries;

    const entries = [...pool]
      .filter(e => e[metricKey] > 0)
      .sort((a, b) => b[metricKey] - a[metricKey])
      .slice(0, 20)
      .map(e => ({
        holder: e.player,
        group: "athletes",
        edId: e.edId,
        gameId: e.gameId,
        valueText: `${e[metricKey]} ${suffix}`,
        detail: `${e.date} • ${e.edName} vs ${e.opp}`
      }));

    if (entries.length > 0) {
      blocks.push({ id, title, group: "athletes", entries });
    }
  };

  const addCareerTotalPlayerBlock = (id, title, statKey, suffix, minGames = 0) => {
    const entries = Object.values(playerAgg)
      .filter(p => p[statKey] > 0 && p.g >= minGames)
      .sort((a, b) => (b[statKey] - a[statKey]) || (b.g - a.g))
      .slice(0, 20)
      .map(p => ({
        holder: p.name,
        group: "athletes",
        edId: null,
        gameId: null,
        valueText: `${p[statKey]} ${suffix}`,
        detail: `${stageLabel} (${p.g}J)`
      }));

    if (entries.length > 0) {
      blocks.push({ id, title, group: "athletes", entries });
    }
  };

  const addSeasonAvgBlock = (id, title, arr) => {
    const entries = [...arr]
      .sort((a, b) => b.valNum - a.valNum)
      .slice(0, 20)
      .map(({ valNum, ...rest }) => ({ ...rest, group: "athletes" }));
    if (entries.length > 0) {
      blocks.push({ id, title, group: "athletes", entries });
    }
  };

  const addAwardBlock = (id, title, statKey, suffix) => {
    const entries = Object.values(playerAgg)
      .filter(p => (p[statKey] || 0) > 0)
      .sort((a, b) => (b[statKey] - a[statKey]) || (b.g - a.g))
      .slice(0, 20)
      .map(p => ({
        holder: p.name,
        group: "awards",
        edId: null,
        gameId: null,
        valueText: `${p[statKey]} ${suffix}`,
        detail: `${p.editionsSet.size} edição(ões)`
      }));

    if (entries.length > 0) {
      blocks.push({ id, title, group: "awards", entries });
    }
  };

  addSingleGamePlayerBlock("cat-pts-game", "Mais Pontos num Jogo", "pts", "PTS");
  addCareerTotalPlayerBlock("cat-pts-alltime", "Mais Pontos na História", "pts", "PTS");
  addSeasonAvgBlock("cat-ppg-season", "Maior Média de PPG numa Temporada", editionAvgs.ppg);
  addSeasonAvgBlock("cat-pts-ed", "Mais Pontos Totais numa Edição", editionMaxPts);

  addSingleGamePlayerBlock("cat-reb-game", "Mais Rebotes num Jogo", "reb", "REB");
  addCareerTotalPlayerBlock("cat-reb-alltime", "Mais Rebotes na História", "reb", "REB");
  addSeasonAvgBlock("cat-rpg-season", "Maior Média de RPG numa Temporada", editionAvgs.rpg);

  addSingleGamePlayerBlock("cat-ast-game", "Mais Assistências num Jogo", "ast", "AST");
  addCareerTotalPlayerBlock("cat-ast-alltime", "Mais Assistências na História", "ast", "AST");
  addSeasonAvgBlock("cat-apg-season", "Maior Média de APG numa Temporada", editionAvgs.apg);

  addSingleGamePlayerBlock("cat-stl-game", "Mais Roubos de Bola num Jogo", "stl", "STL", true);
  addCareerTotalPlayerBlock("cat-stl-alltime", "Mais Roubos de Bola na História", "stl", "STL");
  addSeasonAvgBlock("cat-spg-season", "Maior Média de SPG numa Temporada", editionAvgs.spg);

  addSingleGamePlayerBlock("cat-blk-game", "Mais Tocos num Jogo", "blk", "BLK", true);
  addCareerTotalPlayerBlock("cat-blk-alltime", "Mais Tocos na História", "blk", "BLK");
  addSeasonAvgBlock("cat-bpg-season", "Maior Média de BPG numa Temporada", editionAvgs.bpg);

  addSingleGamePlayerBlock("cat-to-game", "Mais TO por Partida (Jogo Único)", "to", "TO", true);
  addSeasonAvgBlock("cat-tpg-season", "Maior Média de TO por Partida numa Temporada", editionAvgs.tpg);
  addCareerTotalPlayerBlock("cat-to-alltime", "Mais Turnovers na História", "to", "TO");

  addSingleGamePlayerBlock("cat-gmsc-game", "Maior Game Score num Jogo", "gmsc", "GmSc");
  addCareerTotalPlayerBlock("cat-dd-alltime", "Mais Double-Doubles na História", "dd", "DD");

  // Prêmios & Destaques
  addAwardBlock("cat-potg-alltime", "Mais vezes destaque da partida", "potg", "vezes");
  addAwardBlock("cat-mvp-wins", "Mais vezes MVP", "mvpWins", "título(s)");
  addAwardBlock("cat-dpoc-wins", "Mais vezes DPOC", "dpocWins", "título(s)");
  addAwardBlock("cat-mip-wins", "Mais vezes MIP", "mipWins", "título(s)");
  addAwardBlock("cat-fmvp-wins", "Mais vezes FMVP", "fmvpWins", "título(s)");
  addAwardBlock("cat-champ-wins", "Mais vezes Campeão(ã)", "champWins", "título(s)");
  addAwardBlock("cat-lvp-wins", "Mais vezes LVP", "lvpWins", "vez(es)");

  const mvpTop5Entries = Object.values(playerAgg)
    .filter(p => (p.mvpTop5 || 0) > 0)
    .sort((a, b) => (b.mvpTop5 - a.mvpTop5) || (b.mvpWins - a.mvpWins) || (b.g - a.g))
    .slice(0, 20)
    .map(p => ({
      holder: p.name,
      group: "awards",
      edId: null,
      gameId: null,
      valueText: `${p.mvpTop5} indicação(ões)`,
      detail: `${stageLabel} • Top 5 MVP`
    }));
  if (mvpTop5Entries.length > 0) {
    blocks.push({ id: "cat-mvp-top5", title: "Mais Indicações Top 5 MVP", group: "awards", entries: mvpTop5Entries });
  }

  const mostGamesEntries = Object.values(playerAgg)
    .filter(p => p.g > 0)
    .sort((a, b) => b.g - a.g)
    .slice(0, 20)
    .map(p => ({
      holder: p.name,
      group: "athletes",
      edId: null,
      gameId: null,
      valueText: `${p.g} jogos`,
      detail: `${stageLabel} • ${p.editionsSet.size} edição(ões)`
    }));
  if (mostGamesEntries.length > 0) {
    blocks.push({ id: "cat-most-games", title: "Mais Partidas na História", group: "athletes", entries: mostGamesEntries });
  }

  const winrateEntries = Object.values(playerAgg)
    .filter(p => p.g >= 4)
    .map(p => ({
      holder: p.name,
      wins: p.wins,
      losses: p.g - p.wins,
      total: p.g,
      pct: p.wins / p.g
    }))
    .sort((a, b) => (b.pct - a.pct) || (b.wins - a.wins))
    .slice(0, 20)
    .map(w => ({
      holder: w.holder,
      group: "athletes",
      edId: null,
      gameId: null,
      valueText: `${(w.pct * 100).toFixed(1)}%`,
      detail: `${w.wins}V - ${w.losses}D (${w.total} jogos • ${stageLabel})`
    }));
  if (winrateEntries.length > 0) {
    blocks.push({ id: "cat-winrate", title: "Maior Winrate Individual (mín. 4J)", group: "athletes", entries: winrateEntries });
  }

  const uniqueTeamGames = [];
  const seenGameIds = new Set();
  edIds.forEach(edId => {
    const ed = LEAGUE_DATA[category].editions[edId];
    ed.games.forEach(g => {
      if (g.upcoming || seenGameIds.has(g.id)) return;
      if (useStageFilter) {
        const matchesStage = isFinals ? !!g.isPlayoff : !g.isPlayoff;
        if (!matchesStage) return;
      }
      seenGameIds.add(g.id);
      uniqueTeamGames.push({ ...g, edId, edName: ed.name });
    });
  });

  const diffEntries = [];
  uniqueTeamGames.forEach(g => {
    if (g.scoreA > g.scoreB) {
      diffEntries.push({
        holder: g.teamA,
        isTeam: true,
        edId: g.edId,
        gameId: g.id,
        margin: g.scoreA - g.scoreB,
        valueText: `+${g.scoreA - g.scoreB} PTS`,
        detail: `${g.date} • ${g.scoreA} x ${g.scoreB} vs ${g.teamB} (${g.edName})`
      });
    } else if (g.scoreB > g.scoreA) {
      diffEntries.push({
        holder: g.teamB,
        isTeam: true,
        edId: g.edId,
        gameId: g.id,
        margin: g.scoreB - g.scoreA,
        valueText: `+${g.scoreB - g.scoreA} PTS`,
        detail: `${g.date} • ${g.scoreB} x ${g.scoreA} vs ${g.teamA} (${g.edName})`
      });
    }
  });
  diffEntries.sort((a, b) => b.margin - a.margin);
  if (diffEntries.length > 0) {
    blocks.push({
      id: "cat-team-diff-game",
      title: "Equipe: Maior Diferença de Pontos num Jogo",
      group: "teams",
      entries: diffEntries.slice(0, 20).map(({ margin, ...rest }) => rest)
    });
  }

  const teamHighPtsEntries = [...teamGameEntries]
    .filter(e => !useStageFilter || (isFinals ? LEAGUE_DATA[category].editions[e.edId].games.find(x => x.id === e.gameId)?.isPlayoff : !LEAGUE_DATA[category].editions[e.edId].games.find(x => x.id === e.gameId)?.isPlayoff))
    .sort((a, b) => b.ptsFor - a.ptsFor)
    .slice(0, 20)
    .map(e => ({
      holder: e.team,
      isTeam: true,
      edId: e.edId,
      gameId: e.gameId,
      valueText: `${e.ptsFor} PTS`,
      detail: `${e.date} • vs ${e.opp} (${e.edName})`
    }));
  if (teamHighPtsEntries.length > 0) {
    blocks.push({ id: "cat-team-high-pts", title: "Equipe: Maior Pontuação num Jogo", group: "teams", entries: teamHighPtsEntries });
  }

  const teamWinrateEntries = Object.values(teamCareerAgg)
    .map(t => {
      const total = t.w + t.l;
      return { ...t, total, pct: total ? t.w / total : 0 };
    })
    .filter(t => t.total > 0)
    .sort((a, b) => (b.pct - a.pct) || (b.diff - a.diff) || (b.pf - a.pf))
    .slice(0, 20)
    .map(t => ({
      holder: t.team,
      isTeam: true,
      edId: t.edId,
      gameId: null,
      valueText: `${(t.pct * 100).toFixed(1)}%`,
      detail: `${t.w}V-${t.l}D • Saldo ${t.diff >= 0 ? "+" : ""}${t.diff}`
    }));
  if (teamWinrateEntries.length > 0) {
    blocks.push({ id: "cat-team-winrate", title: "Equipe: Maior Winrate (Desempate no Saldo)", group: "teams", entries: teamWinrateEntries });
  }

  const teamFewestAllowedEntries = [...teamGameEntries]
    .filter(e => !useStageFilter || (isFinals ? LEAGUE_DATA[category].editions[e.edId].games.find(x => x.id === e.gameId)?.isPlayoff : !LEAGUE_DATA[category].editions[e.edId].games.find(x => x.id === e.gameId)?.isPlayoff))
    .sort((a, b) => (a.ptsAgainst - b.ptsAgainst) || (b.margin - a.margin))
    .slice(0, 20)
    .map(e => ({
      holder: e.team,
      isTeam: true,
      edId: e.edId,
      gameId: e.gameId,
      valueText: `${e.ptsAgainst} PTS sofridos`,
      detail: `${e.date} • vs ${e.opp} (${e.ptsFor}x${e.ptsAgainst} • ${e.edName})`
    }));
  if (teamFewestAllowedEntries.length > 0) {
    blocks.push({ id: "cat-team-low-pa", title: "Equipe: Menos Pontos Sofridos num Jogo", group: "teams", entries: teamFewestAllowedEntries });
  }

  const totalPtsGameEntries = [...uniqueTeamGames]
    .sort((a, b) => ((b.scoreA || 0) + (b.scoreB || 0)) - ((a.scoreA || 0) + (a.scoreB || 0)))
    .slice(0, 20)
    .map(g => ({
      holder: `${g.teamA} x ${g.teamB}`,
      isTeam: false,
      edId: g.edId,
      gameId: g.id,
      valueText: `${(g.scoreA || 0) + (g.scoreB || 0)} PTS`,
      detail: `${g.date} • Placar ${g.scoreA}x${g.scoreB} (${g.edName})`
    }));
  if (totalPtsGameEntries.length > 0) {
    blocks.push({ id: "cat-total-pts-game", title: "Jogo: Maior Pontuação Total Combinada", group: "games", entries: totalPtsGameEntries });
  }

  const teamSeasonPfEntries = [...teamSeasonEntries]
    .sort((a, b) => (b.pf - a.pf) || (b.diff - a.diff))
    .slice(0, 20)
    .map(s => ({
      holder: s.team,
      isTeam: true,
      edId: s.edId,
      gameId: null,
      valueText: `${s.pf} PP`,
      detail: `${s.edName} • ${s.w}V-${s.l}D (Saldo ${s.diff >= 0 ? "+" : ""}${s.diff})`
    }));
  if (teamSeasonPfEntries.length > 0) {
    blocks.push({ id: "cat-team-season-pf", title: "Equipe: Mais Pontos Pró numa Edição", group: "teams", entries: teamSeasonPfEntries });
  }

  return blocks;
}

function setRecordsSearch(val) {
  state.recordsSearch = val;
  render();
}

function renderRecords() {
  const showStageToggle = state.category === "M";
  const allBlocks = computeRecordCategories(state.category, state.recordsStage);
  const q = (state.recordsSearch || "").trim().toLowerCase();

  const groupBlocks = q
    ? allBlocks
    : allBlocks.filter(block => block.group === state.recordsGroup);

  const visibleBlocks = groupBlocks
    .map(block => {
      const matchingEntries = block.entries.filter(entry =>
        !q ||
        block.title.toLowerCase().includes(q) ||
        entry.holder.toLowerCase().includes(q) ||
        entry.valueText.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q)
      );
      const isExpanded = !!state.expandedRecordCats[block.id] || !!q;
      const shownEntries = matchingEntries.slice(0, isExpanded ? 20 : 5);

      return {
        ...block,
        matchingEntries,
        shownEntries,
        isExpanded
      };
    })
    .filter(block => block.shownEntries.length > 0);

  return `
    <div class="section-header">
      <h2>Records Históricos — Divisão ${state.category === "M" ? "Masculina" : "Feminina"}</h2>
      <span>Top 5 por padrão • Setinha para expandir até Top 20</span>
    </div>

    ${showStageToggle ? `
      <div class="sub-tabs">
        <button class="sub-tab-btn ${state.recordsStage === "regular" ? "active" : ""}" onclick="setRecordsStage('regular')">Fase de Grupos</button>
        <button class="sub-tab-btn ${state.recordsStage === "finals" ? "active" : ""}" onclick="setRecordsStage('finals')">Finais</button>
      </div>
    ` : ""}

    <div class="sub-tabs">
      <button class="sub-tab-btn ${state.recordsGroup === "athletes" ? "active" : ""}" onclick="setRecordsGroup('athletes')">Atletas</button>
      <button class="sub-tab-btn ${state.recordsGroup === "teams" ? "active" : ""}" onclick="setRecordsGroup('teams')">Equipes</button>
      <button class="sub-tab-btn ${state.recordsGroup === "games" ? "active" : ""}" onclick="setRecordsGroup('games')">Jogos</button>
      <button class="sub-tab-btn ${state.recordsGroup === "awards" ? "active" : ""}" onclick="setRecordsGroup('awards')">Prêmios</button>
    </div>

    <div class="records-toolbar">
      <input
        type="text"
        class="records-search-input"
        placeholder="Pesquisar recorde, atleta, equipe ou marca (ex: história, ppg, to, mvp, winrate, diferença)..."
        value="${state.recordsSearch.replace(/"/g, "&quot;")}"
        oninput="setRecordsSearch(this.value)"
      />
      ${state.recordsSearch ? `<button type="button" class="toggle-box-btn" onclick="setRecordsSearch('')">Limpar busca</button>` : ""}
    </div>

    ${visibleBlocks.length === 0 ? `
      <div class="bref-card">
        <p style="color:#666;">Nenhum recorde encontrado para "${state.recordsSearch}".</p>
      </div>
    ` : `
      <div class="records-grid-2">
        ${visibleBlocks.map(block => {
          const canToggle = !q && block.matchingEntries.length > 5;
          const maxAvailable = Math.min(20, block.matchingEntries.length);

          return `
            <div class="record-category-card" id="${block.id}">
              <div class="record-category-head">
                <div>
                  <span class="record-category-title">${block.title}</span>
                  <span class="record-category-meta"> • Top ${block.shownEntries.length} (até ${maxAvailable})</span>
                </div>
                ${canToggle ? `
                  <button type="button" class="record-expand-btn" onclick="toggleRecordCategory('${block.id}')">
                    ${block.isExpanded ? "▲ Top 5" : `▼ Top ${maxAvailable}`}
                  </button>
                ` : ""}
              </div>
              <div class="table-wrap" style="border:none;">
                <table class="bref-table">
                  <thead>
                    <tr>
                      <th class="center">#</th>
                      <th class="left">Detentor(a)</th>
                      <th>Marca</th>
                      <th class="left">Contexto / Súmula</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${block.shownEntries.map((r, idx) => {
                      const holderHtml = r.isTeam
                        ? `<span class="team-link" onclick="openTeamProfile('${r.holder}', '${r.edId || ""}')">${r.holder}</span>`
                        : (r.holder.includes(" x ")
                            ? `<strong>${r.holder}</strong>`
                            : `<span class="player-link" onclick="openPlayerProfile('${r.holder}')">${r.holder}</span>`);

                      const contextHtml = (r.gameId && r.edId)
                        ? `<span class="game-link" onclick="openGameBoxScore('${r.edId}', '${r.gameId}')">${r.detail} ↗</span>`
                        : r.detail;

                      return `
                        <tr class="${idx === 0 ? "highlight-row" : ""}">
                          <td class="center"><strong>${idx + 1}</strong></td>
                          <td class="left">${holderHtml}</td>
                          <td><strong>${r.valueText}</strong></td>
                          <td class="left">${contextHtml}</td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `}
  `;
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

  if (state.category === "F") {
    const mvpItem = ed.awards?.MVP?.[0];
    if (mvpItem && teamPlayers.some(p => p.name === mvpItem.player)) {
      teamAchievements.push({ code: `⭐ MVP: ${mvpItem.player}`, gold: true });
    }
  } else if (ed.fmvp && teamPlayers.some(p => p.name === ed.fmvp)) {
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

  const titleWins = {};
  (player.wonTitles || []).forEach(w => {
    if (!titleWins[w.title]) titleWins[w.title] = [];
    titleWins[w.title].push(w);
  });
  const titleOrder = ["CHAMP", "FMVP", "MVP", "DPOC", "MIP", "PTS", "REB", "AST", "STL", "BLK", "LVP"];
  const fixedWinnerBadges = titleOrder
    .filter(t => (titleWins[t] || []).length > 0)
    .map(t => {
      const wins = titleWins[t];
      const count = wins.length;
      const latest = wins[wins.length - 1];
      const edNum = latest.edId.replace("ed", "");
      const label = count === 1 ? `ED${edNum}: ${t}` : `${count}x ${t}`;
      return {
        title: t,
        label,
        edId: latest.edId
      };
    });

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

      ${fixedWinnerBadges.length > 0 ? `
        <div class="profile-trophies">
          <h4>🏆 CONQUISTAS</h4>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(120px,1fr));gap:6px;">
            ${fixedWinnerBadges.map(b => `
              <span class="award-link ${b.title === "LVP" ? "" : "gold"}" style="font-size:11.5px;padding:4px 8px;text-align:center;" onclick="navigateTo('overview', '${b.edId}', 'awardsSection')">
                ${b.title === "LVP" ? "📉" : "🏆"} ${b.label}
              </span>
            `).join("")}
          </div>
        </div>
      ` : ""}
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
        <span>Médias e totais de playoffs/finais</span>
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
                <td><strong>${s.pPts}</strong></td>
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
              <td class="left">${renderTeamLinksHtml(g.team, g.edId)}</td>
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
    case "records":
      container.innerHTML = renderRecords();
      break;
    case "draft":
      container.innerHTML = renderDraft();
      break;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  render();
});
