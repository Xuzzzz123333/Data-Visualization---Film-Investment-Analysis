// 全局配置 (Global Config)
const margin = { top: 30, right: 20, bottom: 50, left: 60 };

// 统一管理：当前选中的类型 (Set 支持多选对比)
const globalState = {
  selectedGenres: new Set()
};

/**
 * 切换类型的选中状态
 * @param {string} genre 类型名
 */
function toggleGenreSelection(genre) {
  if (globalState.selectedGenres.has(genre)) {
    globalState.selectedGenres.delete(genre);
  } else {
    // 为保持雷达图清晰，建议最多选 2 个进行对比
    if (globalState.selectedGenres.size >= 2) {
      // 如果已经选了两个，踢掉最老的一个 (先进先出)
      const first = globalState.selectedGenres.values().next().value;
      globalState.selectedGenres.delete(first);
    }
    globalState.selectedGenres.add(genre);
  }
  updateGlobalLinkage();
}

/**
 * 全局联动同步函数：更新所有图表的高亮/置灰状态，并刷新雷达图
 */
function updateGlobalLinkage() {
  const selected = globalState.selectedGenres;
  const hasSelection = selected.size > 0;

  // 1. 浮动指示器 (Floating Indicator)
  const fi = d3.select("#floating-indicator");
  if (hasSelection) {
    fi.classed("visible", true);
    const genresArr = Array.from(selected);
    const container = d3.select("#fi-genres");
    container.selectAll(".fi-tag")
      .data(genresArr, d => d)
      .join(
        enter => enter.append("div").attr("class", "fi-tag"),
        update => update,
        exit => exit.remove()
      )
      .style("border-left", d => `4px solid ${genreColorScale(d)}`)
      .html(d => `<span>${d}</span> <span class="fi-close" style="cursor:pointer;margin-left:8px;opacity:0.6;">×</span>`)
      .select(".fi-close")
      .on("click", (e, d) => {
        e.stopPropagation();
        toggleGenreSelection(d);
      });
  } else {
    fi.classed("visible", false);
  }

  // 2. 散点图 (Chart 1)
  d3.selectAll(".scatter-circle").transition().duration(400)
    .style("opacity", d => !hasSelection ? 0.5 : (selected.has(d.genre) ? 1 : 0.05))
    .style("stroke", d => selected.has(d.genre) ? "#fff" : "#000")
    .style("stroke-width", d => selected.has(d.genre) ? "1.5px" : "0.3px");

  // 同时更新散点图图例的透明度
  d3.selectAll(".legend-item")
    .style("opacity", d => (!hasSelection || selected.has(d.genre)) ? 1 : 0.3);

  // 3. ROI 趋势图 (Chart 2)
  // 注意：ROI 图有自己的 state.visible，我们主要是在视觉上“强调”选中的
  d3.selectAll(".roi-line-path").transition().duration(400)
    .style("opacity", d => !hasSelection ? 0.95 : (selected.has(d.genre) ? 1 : 0.1))
    .style("stroke-width", d => selected.has(d.genre) ? 4 : 1.9);

  // 4. 河流图 (Chart 3)
  d3.selectAll(".river-path").transition().duration(400)
    .style("opacity", d => !hasSelection ? 0.9 : (selected.has(d.key) ? 1 : 0.1))
    .attr("stroke", d => selected.has(d.key) ? "#fff" : "rgba(0,0,0,0.3)")
    .attr("stroke-width", d => selected.has(d.key) ? 1.5 : 0.5);

  // 5. 投资潜力雷达图 (Chart 4)
  if (hasSelection) {
    d3.select("#radar-section").style("display", "block");
    drawRadarChart(Array.from(selected));
  } else {
    d3.select("#radar-section").style("display", "none");
  }
}
const rawData =
  // vvvvvvvvvvvvvvvv 在这里粘贴 JSON 内容 vvvvvvvvvvvvvvvv
  [
    {
      "title": "Avatar",
      "budget": 237000000,
      "revenue": 2787965087,
      "vote_average": 7.2,
      "popularity": 150.437577,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Pirates of the Caribbean: At World's End",
      "budget": 300000000,
      "revenue": 961000000,
      "vote_average": 6.9,
      "popularity": 139.082615,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Spectre",
      "budget": 245000000,
      "revenue": 880674609,
      "vote_average": 6.3,
      "popularity": 107.376788,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "The Dark Knight Rises",
      "budget": 250000000,
      "revenue": 1084939099,
      "vote_average": 7.6,
      "popularity": 112.31295,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "John Carter",
      "budget": 260000000,
      "revenue": 284139100,
      "vote_average": 6.1,
      "popularity": 43.926995,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Spider-Man 3",
      "budget": 258000000,
      "revenue": 890871626,
      "vote_average": 5.9,
      "popularity": 115.699814,
      "genre": "Fantasy",
      "year": 2007.0
    },
    {
      "title": "Tangled",
      "budget": 260000000,
      "revenue": 591794936,
      "vote_average": 7.4,
      "popularity": 48.681969,
      "genre": "Animation",
      "year": 2010.0
    },
    {
      "title": "Avengers: Age of Ultron",
      "budget": 280000000,
      "revenue": 1405403694,
      "vote_average": 7.3,
      "popularity": 134.279229,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Harry Potter and the Half-Blood Prince",
      "budget": 250000000,
      "revenue": 933959197,
      "vote_average": 7.4,
      "popularity": 98.885637,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Batman v Superman: Dawn of Justice",
      "budget": 250000000,
      "revenue": 873260194,
      "vote_average": 5.7,
      "popularity": 155.790452,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Superman Returns",
      "budget": 270000000,
      "revenue": 391081192,
      "vote_average": 5.4,
      "popularity": 57.925623,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Quantum of Solace",
      "budget": 200000000,
      "revenue": 586090727,
      "vote_average": 6.1,
      "popularity": 107.928811,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Pirates of the Caribbean: Dead Man's Chest",
      "budget": 200000000,
      "revenue": 1065659812,
      "vote_average": 7.0,
      "popularity": 145.847379,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "The Lone Ranger",
      "budget": 255000000,
      "revenue": 89289910,
      "vote_average": 5.9,
      "popularity": 49.046956,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Man of Steel",
      "budget": 225000000,
      "revenue": 662845518,
      "vote_average": 6.5,
      "popularity": 99.398009,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Chronicles of Narnia: Prince Caspian",
      "budget": 225000000,
      "revenue": 419651413,
      "vote_average": 6.3,
      "popularity": 53.978602,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "The Avengers",
      "budget": 220000000,
      "revenue": 1519557910,
      "vote_average": 7.4,
      "popularity": 144.448633,
      "genre": "Science Fiction",
      "year": 2012.0
    },
    {
      "title": "Pirates of the Caribbean: On Stranger Tides",
      "budget": 380000000,
      "revenue": 1045713802,
      "vote_average": 6.4,
      "popularity": 135.413856,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Men in Black 3",
      "budget": 225000000,
      "revenue": 624026776,
      "vote_average": 6.2,
      "popularity": 52.035179,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "The Hobbit: The Battle of the Five Armies",
      "budget": 250000000,
      "revenue": 956019788,
      "vote_average": 7.1,
      "popularity": 120.965743,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "The Amazing Spider-Man",
      "budget": 215000000,
      "revenue": 752215857,
      "vote_average": 6.5,
      "popularity": 89.866276,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Robin Hood",
      "budget": 200000000,
      "revenue": 310669540,
      "vote_average": 6.2,
      "popularity": 37.668301,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "The Hobbit: The Desolation of Smaug",
      "budget": 250000000,
      "revenue": 958400000,
      "vote_average": 7.6,
      "popularity": 94.370564,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "The Golden Compass",
      "budget": 180000000,
      "revenue": 372234864,
      "vote_average": 5.8,
      "popularity": 42.990906,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "King Kong",
      "budget": 207000000,
      "revenue": 550000000,
      "vote_average": 6.6,
      "popularity": 61.22601,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Titanic",
      "budget": 200000000,
      "revenue": 1845034188,
      "vote_average": 7.5,
      "popularity": 100.025899,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Captain America: Civil War",
      "budget": 250000000,
      "revenue": 1153304495,
      "vote_average": 7.1,
      "popularity": 198.372395,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "Battleship",
      "budget": 209000000,
      "revenue": 303025485,
      "vote_average": 5.5,
      "popularity": 64.928382,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "Jurassic World",
      "budget": 150000000,
      "revenue": 1513528810,
      "vote_average": 6.5,
      "popularity": 418.708552,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Skyfall",
      "budget": 200000000,
      "revenue": 1108561013,
      "vote_average": 6.9,
      "popularity": 93.004993,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Spider-Man 2",
      "budget": 200000000,
      "revenue": 783766341,
      "vote_average": 6.7,
      "popularity": 35.149586,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Iron Man 3",
      "budget": 200000000,
      "revenue": 1215439994,
      "vote_average": 6.8,
      "popularity": 77.68208,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Alice in Wonderland",
      "budget": 200000000,
      "revenue": 1025491110,
      "vote_average": 6.4,
      "popularity": 78.530105,
      "genre": "Family",
      "year": 2010.0
    },
    {
      "title": "X-Men: The Last Stand",
      "budget": 210000000,
      "revenue": 459359555,
      "vote_average": 6.3,
      "popularity": 3.857526,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Monsters University",
      "budget": 200000000,
      "revenue": 743559607,
      "vote_average": 7.0,
      "popularity": 89.186492,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Transformers: Revenge of the Fallen",
      "budget": 150000000,
      "revenue": 836297228,
      "vote_average": 6.0,
      "popularity": 21.939663,
      "genre": "Science Fiction",
      "year": 2009.0
    },
    {
      "title": "Transformers: Age of Extinction",
      "budget": 210000000,
      "revenue": 1091405097,
      "vote_average": 5.8,
      "popularity": 116.840296,
      "genre": "Science Fiction",
      "year": 2014.0
    },
    {
      "title": "Oz: The Great and Powerful",
      "budget": 200000000,
      "revenue": 491868548,
      "vote_average": 5.7,
      "popularity": 46.985445,
      "genre": "Fantasy",
      "year": 2013.0
    },
    {
      "title": "The Amazing Spider-Man 2",
      "budget": 200000000,
      "revenue": 705717432,
      "vote_average": 6.5,
      "popularity": 89.270217,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "TRON: Legacy",
      "budget": 170000000,
      "revenue": 400062763,
      "vote_average": 6.3,
      "popularity": 73.79505,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Cars 2",
      "budget": 200000000,
      "revenue": 559852396,
      "vote_average": 5.8,
      "popularity": 49.98659,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "Green Lantern",
      "budget": 200000000,
      "revenue": 219851172,
      "vote_average": 5.1,
      "popularity": 51.872839,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Toy Story 3",
      "budget": 200000000,
      "revenue": 1066969703,
      "vote_average": 7.6,
      "popularity": 59.995418,
      "genre": "Animation",
      "year": 2010.0
    },
    {
      "title": "Terminator Salvation",
      "budget": 200000000,
      "revenue": 371353001,
      "vote_average": 5.9,
      "popularity": 71.862892,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Furious 7",
      "budget": 190000000,
      "revenue": 1506249360,
      "vote_average": 7.3,
      "popularity": 102.322217,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "World War Z",
      "budget": 200000000,
      "revenue": 531865000,
      "vote_average": 6.7,
      "popularity": 81.834855,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "X-Men: Days of Future Past",
      "budget": 250000000,
      "revenue": 747862775,
      "vote_average": 7.5,
      "popularity": 118.078691,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Star Trek Into Darkness",
      "budget": 190000000,
      "revenue": 467365246,
      "vote_average": 7.4,
      "popularity": 78.291018,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Jack the Giant Slayer",
      "budget": 195000000,
      "revenue": 197687603,
      "vote_average": 5.5,
      "popularity": 43.349855,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Great Gatsby",
      "budget": 105000000,
      "revenue": 351040419,
      "vote_average": 7.3,
      "popularity": 61.196071,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Prince of Persia: The Sands of Time",
      "budget": 150000000,
      "revenue": 335154643,
      "vote_average": 6.2,
      "popularity": 62.169881,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Pacific Rim",
      "budget": 180000000,
      "revenue": 407602906,
      "vote_average": 6.7,
      "popularity": 56.523205,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Transformers: Dark of the Moon",
      "budget": 195000000,
      "revenue": 1123746996,
      "vote_average": 6.1,
      "popularity": 28.529607,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Indiana Jones and the Kingdom of the Crystal Skull",
      "budget": 185000000,
      "revenue": 786636033,
      "vote_average": 5.7,
      "popularity": 75.674458,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "The Good Dinosaur",
      "budget": 175000000,
      "revenue": 331926147,
      "vote_average": 6.6,
      "popularity": 51.692953,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "Brave",
      "budget": 185000000,
      "revenue": 538983207,
      "vote_average": 6.7,
      "popularity": 125.114374,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Star Trek Beyond",
      "budget": 185000000,
      "revenue": 343471816,
      "vote_average": 6.6,
      "popularity": 65.352913,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "WALL\u00b7E",
      "budget": 180000000,
      "revenue": 521311860,
      "vote_average": 7.8,
      "popularity": 66.390712,
      "genre": "Animation",
      "year": 2008.0
    },
    {
      "title": "Rush Hour 3",
      "budget": 140000000,
      "revenue": 258022233,
      "vote_average": 6.1,
      "popularity": 22.57178,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "2012",
      "budget": 200000000,
      "revenue": 769653595,
      "vote_average": 5.6,
      "popularity": 45.274225,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "A Christmas Carol",
      "budget": 200000000,
      "revenue": 325233863,
      "vote_average": 6.6,
      "popularity": 39.744242,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "Jupiter Ascending",
      "budget": 176000003,
      "revenue": 183987723,
      "vote_average": 5.2,
      "popularity": 85.36908,
      "genre": "Science Fiction",
      "year": 2015.0
    },
    {
      "title": "The Legend of Tarzan",
      "budget": 180000000,
      "revenue": 356743061,
      "vote_average": 5.5,
      "popularity": 42.741719,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe",
      "budget": 180000000,
      "revenue": 748806957,
      "vote_average": 6.7,
      "popularity": 67.391328,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "X-Men: Apocalypse",
      "budget": 178000000,
      "revenue": 543934787,
      "vote_average": 6.4,
      "popularity": 139.272042,
      "genre": "Science Fiction",
      "year": 2016.0
    },
    {
      "title": "The Dark Knight",
      "budget": 185000000,
      "revenue": 1004558444,
      "vote_average": 8.2,
      "popularity": 187.322927,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Up",
      "budget": 175000000,
      "revenue": 735099082,
      "vote_average": 7.7,
      "popularity": 92.201962,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "Monsters vs Aliens",
      "budget": 175000000,
      "revenue": 381509870,
      "vote_average": 6.0,
      "popularity": 36.167578,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "Iron Man",
      "budget": 140000000,
      "revenue": 585174222,
      "vote_average": 7.4,
      "popularity": 120.725053,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Hugo",
      "budget": 170000000,
      "revenue": 185770160,
      "vote_average": 7.0,
      "popularity": 32.319043,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Wild Wild West",
      "budget": 170000000,
      "revenue": 222104681,
      "vote_average": 5.1,
      "popularity": 40.748915,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "The Mummy: Tomb of the Dragon Emperor",
      "budget": 145000000,
      "revenue": 401128639,
      "vote_average": 5.2,
      "popularity": 60.034162,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Suicide Squad",
      "budget": 175000000,
      "revenue": 745000000,
      "vote_average": 5.9,
      "popularity": 90.23792,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Evan Almighty",
      "budget": 175000000,
      "revenue": 173000000,
      "vote_average": 5.3,
      "popularity": 27.082182,
      "genre": "Fantasy",
      "year": 2007.0
    },
    {
      "title": "Edge of Tomorrow",
      "budget": 178000000,
      "revenue": 370541256,
      "vote_average": 7.6,
      "popularity": 79.456485,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Waterworld",
      "budget": 175000000,
      "revenue": 264218220,
      "vote_average": 5.9,
      "popularity": 44.640292,
      "genre": "Adventure",
      "year": 1995.0
    },
    {
      "title": "G.I. Joe: The Rise of Cobra",
      "budget": 175000000,
      "revenue": 302469017,
      "vote_average": 5.6,
      "popularity": 32.852443,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Inside Out",
      "budget": 175000000,
      "revenue": 857611174,
      "vote_average": 8.0,
      "popularity": 128.655964,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Jungle Book",
      "budget": 175000000,
      "revenue": 966550600,
      "vote_average": 6.7,
      "popularity": 94.199316,
      "genre": "Family",
      "year": 2016.0
    },
    {
      "title": "Iron Man 2",
      "budget": 200000000,
      "revenue": 623933331,
      "vote_average": 6.6,
      "popularity": 77.300194,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Snow White and the Huntsman",
      "budget": 170000000,
      "revenue": 396600000,
      "vote_average": 5.8,
      "popularity": 77.178973,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Maleficent",
      "budget": 180000000,
      "revenue": 758539785,
      "vote_average": 7.0,
      "popularity": 110.620647,
      "genre": "Fantasy",
      "year": 2014.0
    },
    {
      "title": "Dawn of the Planet of the Apes",
      "budget": 170000000,
      "revenue": 710644566,
      "vote_average": 7.3,
      "popularity": 243.791743,
      "genre": "Science Fiction",
      "year": 2014.0
    },
    {
      "title": "47 Ronin",
      "budget": 175000000,
      "revenue": 150962475,
      "vote_average": 5.9,
      "popularity": 41.796339,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Captain America: The Winter Soldier",
      "budget": 170000000,
      "revenue": 714766572,
      "vote_average": 7.6,
      "popularity": 72.225265,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Shrek Forever After",
      "budget": 165000000,
      "revenue": 752600867,
      "vote_average": 6.0,
      "popularity": 44.041186,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Tomorrowland",
      "budget": 190000000,
      "revenue": 209154322,
      "vote_average": 6.2,
      "popularity": 130.311355,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "Big Hero 6",
      "budget": 165000000,
      "revenue": 652105443,
      "vote_average": 7.8,
      "popularity": 203.73459,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Wreck-It Ralph",
      "budget": 165000000,
      "revenue": 471222889,
      "vote_average": 7.1,
      "popularity": 62.341073,
      "genre": "Family",
      "year": 2012.0
    },
    {
      "title": "The Polar Express",
      "budget": 165000000,
      "revenue": 305875730,
      "vote_average": 6.4,
      "popularity": 47.323228,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Independence Day: Resurgence",
      "budget": 165000000,
      "revenue": 389681935,
      "vote_average": 4.9,
      "popularity": 48.775723,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "How to Train Your Dragon",
      "budget": 165000000,
      "revenue": 494878759,
      "vote_average": 7.5,
      "popularity": 67.263269,
      "genre": "Fantasy",
      "year": 2010.0
    },
    {
      "title": "Terminator 3: Rise of the Machines",
      "budget": 200000000,
      "revenue": 435000000,
      "vote_average": 5.9,
      "popularity": 69.405188,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Guardians of the Galaxy",
      "budget": 170000000,
      "revenue": 773328629,
      "vote_average": 7.9,
      "popularity": 481.098624,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Interstellar",
      "budget": 165000000,
      "revenue": 675120017,
      "vote_average": 8.1,
      "popularity": 724.247784,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Inception",
      "budget": 160000000,
      "revenue": 825532764,
      "vote_average": 8.1,
      "popularity": 167.58371,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Shin Godzilla",
      "budget": 15000000,
      "revenue": 77000000,
      "vote_average": 6.5,
      "popularity": 9.476999,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "The Hobbit: An Unexpected Journey",
      "budget": 250000000,
      "revenue": 1021103568,
      "vote_average": 7.0,
      "popularity": 108.849621,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "The Fast and the Furious",
      "budget": 38000000,
      "revenue": 207283925,
      "vote_average": 6.6,
      "popularity": 6.909942,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The Curious Case of Benjamin Button",
      "budget": 150000000,
      "revenue": 333932083,
      "vote_average": 7.3,
      "popularity": 60.269279,
      "genre": "Fantasy",
      "year": 2008.0
    },
    {
      "title": "X-Men: First Class",
      "budget": 160000000,
      "revenue": 353624124,
      "vote_average": 7.1,
      "popularity": 3.195174,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The Hunger Games: Mockingjay - Part 2",
      "budget": 160000000,
      "revenue": 653428261,
      "vote_average": 6.6,
      "popularity": 127.284427,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "The Sorcerer's Apprentice",
      "budget": 150000000,
      "revenue": 215283742,
      "vote_average": 5.8,
      "popularity": 35.580815,
      "genre": "Fantasy",
      "year": 2010.0
    },
    {
      "title": "Poseidon",
      "budget": 160000000,
      "revenue": 181674817,
      "vote_average": 5.5,
      "popularity": 21.133748,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Alice Through the Looking Glass",
      "budget": 170000000,
      "revenue": 299370084,
      "vote_average": 6.5,
      "popularity": 56.268916,
      "genre": "Fantasy",
      "year": 2016.0
    },
    {
      "title": "Shrek the Third",
      "budget": 160000000,
      "revenue": 798958165,
      "vote_average": 6.0,
      "popularity": 42.986467,
      "genre": "Fantasy",
      "year": 2007.0
    },
    {
      "title": "Warcraft",
      "budget": 160000000,
      "revenue": 433677183,
      "vote_average": 6.3,
      "popularity": 63.148529,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Terminator Genisys",
      "budget": 155000000,
      "revenue": 440603537,
      "vote_average": 5.8,
      "popularity": 202.042635,
      "genre": "Science Fiction",
      "year": 2015.0
    },
    {
      "title": "The Chronicles of Narnia: The Voyage of the Dawn Treader",
      "budget": 155000000,
      "revenue": 415686217,
      "vote_average": 6.2,
      "popularity": 49.661984,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Pearl Harbor",
      "budget": 140000000,
      "revenue": 449220945,
      "vote_average": 6.6,
      "popularity": 34.20669,
      "genre": "History",
      "year": 2001.0
    },
    {
      "title": "Transformers",
      "budget": 150000000,
      "revenue": 709709780,
      "vote_average": 6.6,
      "popularity": 25.468493,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Alexander",
      "budget": 155000000,
      "revenue": 167298192,
      "vote_average": 5.6,
      "popularity": 39.019229,
      "genre": "War",
      "year": 2004.0
    },
    {
      "title": "Harry Potter and the Order of the Phoenix",
      "budget": 150000000,
      "revenue": 938212738,
      "vote_average": 7.4,
      "popularity": 78.144395,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Harry Potter and the Goblet of Fire",
      "budget": 150000000,
      "revenue": 895921036,
      "vote_average": 7.5,
      "popularity": 101.250416,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Hancock",
      "budget": 150000000,
      "revenue": 624029371,
      "vote_average": 6.2,
      "popularity": 56.758411,
      "genre": "Fantasy",
      "year": 2008.0
    },
    {
      "title": "I Am Legend",
      "budget": 150000000,
      "revenue": 585349010,
      "vote_average": 6.9,
      "popularity": 70.867401,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Charlie and the Chocolate Factory",
      "budget": 150000000,
      "revenue": 474968763,
      "vote_average": 6.7,
      "popularity": 53.905592,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Ratatouille",
      "budget": 150000000,
      "revenue": 623722818,
      "vote_average": 7.5,
      "popularity": 65.677399,
      "genre": "Animation",
      "year": 2007.0
    },
    {
      "title": "Batman Begins",
      "budget": 150000000,
      "revenue": 374218673,
      "vote_average": 7.5,
      "popularity": 115.040024,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Madagascar: Escape 2 Africa",
      "budget": 150000000,
      "revenue": 603900354,
      "vote_average": 6.2,
      "popularity": 44.141021,
      "genre": "Family",
      "year": 2008.0
    },
    {
      "title": "Night at the Museum: Battle of the Smithsonian",
      "budget": 150000000,
      "revenue": 413106170,
      "vote_average": 5.9,
      "popularity": 81.781591,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "X-Men Origins: Wolverine",
      "budget": 150000000,
      "revenue": 373062864,
      "vote_average": 6.2,
      "popularity": 5.954334,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "The Matrix Revolutions",
      "budget": 150000000,
      "revenue": 424988211,
      "vote_average": 6.4,
      "popularity": 73.313918,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "Frozen",
      "budget": 150000000,
      "revenue": 1274219009,
      "vote_average": 7.3,
      "popularity": 165.125366,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "The Matrix Reloaded",
      "budget": 150000000,
      "revenue": 738599701,
      "vote_average": 6.7,
      "popularity": 70.78591,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "Thor: The Dark World",
      "budget": 170000000,
      "revenue": 644571402,
      "vote_average": 6.8,
      "popularity": 99.499595,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Mad Max: Fury Road",
      "budget": 150000000,
      "revenue": 378858340,
      "vote_average": 7.2,
      "popularity": 434.278564,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Angels & Demons",
      "budget": 150000000,
      "revenue": 356613439,
      "vote_average": 6.5,
      "popularity": 67.447636,
      "genre": "Thriller",
      "year": 2009.0
    },
    {
      "title": "Thor",
      "budget": 150000000,
      "revenue": 449326618,
      "vote_average": 6.6,
      "popularity": 86.493424,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Bolt",
      "budget": 150000000,
      "revenue": 309979994,
      "vote_average": 6.3,
      "popularity": 41.845878,
      "genre": "Animation",
      "year": 2008.0
    },
    {
      "title": "G-Force",
      "budget": 150000000,
      "revenue": 292817841,
      "vote_average": 5.1,
      "popularity": 26.710398,
      "genre": "Fantasy",
      "year": 2009.0
    },
    {
      "title": "Wrath of the Titans",
      "budget": 150000000,
      "revenue": 301000000,
      "vote_average": 5.5,
      "popularity": 44.927635,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Dark Shadows",
      "budget": 150000000,
      "revenue": 245527149,
      "vote_average": 5.7,
      "popularity": 50.306728,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Mission: Impossible - Rogue Nation",
      "budget": 150000000,
      "revenue": 682330139,
      "vote_average": 7.1,
      "popularity": 114.522237,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Bee Movie",
      "budget": 150000000,
      "revenue": 287594577,
      "vote_average": 5.7,
      "popularity": 29.332905,
      "genre": "Family",
      "year": 2007.0
    },
    {
      "title": "Kung Fu Panda 2",
      "budget": 150000000,
      "revenue": 665692281,
      "vote_average": 6.7,
      "popularity": 51.247321,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "The Last Airbender",
      "budget": 150000000,
      "revenue": 318502923,
      "vote_average": 4.7,
      "popularity": 33.769336,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Mission: Impossible III",
      "budget": 150000000,
      "revenue": 397850012,
      "vote_average": 6.5,
      "popularity": 63.079003,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "White House Down",
      "budget": 150000000,
      "revenue": 205366737,
      "vote_average": 6.4,
      "popularity": 39.004588,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Mars Needs Moms",
      "budget": 150000000,
      "revenue": 38992758,
      "vote_average": 5.5,
      "popularity": 12.362599,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Flushed Away",
      "budget": 149000000,
      "revenue": 64459316,
      "vote_average": 6.0,
      "popularity": 22.550135,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Pan",
      "budget": 150000000,
      "revenue": 128388320,
      "vote_average": 5.9,
      "popularity": 48.03528,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "Mr. Peabody & Sherman",
      "budget": 145000000,
      "revenue": 272912430,
      "vote_average": 6.7,
      "popularity": 38.73494,
      "genre": "Animation",
      "year": 2014.0
    },
    {
      "title": "Troy",
      "budget": 175000000,
      "revenue": 497409852,
      "vote_average": 6.9,
      "popularity": 66.803149,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Madagascar 3: Europe's Most Wanted",
      "budget": 145000000,
      "revenue": 746921274,
      "vote_average": 6.4,
      "popularity": 44.989192,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Die Another Day",
      "budget": 140000000,
      "revenue": 431971116,
      "vote_average": 5.8,
      "popularity": 54.159392,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Ghostbusters",
      "budget": 144000000,
      "revenue": 229147509,
      "vote_average": 5.3,
      "popularity": 66.21806,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Armageddon",
      "budget": 140000000,
      "revenue": 553799566,
      "vote_average": 6.4,
      "popularity": 58.485967,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Men in Black II",
      "budget": 140000000,
      "revenue": 441818803,
      "vote_average": 6.0,
      "popularity": 91.332849,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Beowulf",
      "budget": 70000000,
      "revenue": 195735876,
      "vote_average": 5.5,
      "popularity": 35.601665,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Kung Fu Panda 3",
      "budget": 145000000,
      "revenue": 521170825,
      "vote_average": 6.7,
      "popularity": 56.747978,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Mission: Impossible - Ghost Protocol",
      "budget": 145000000,
      "revenue": 694713380,
      "vote_average": 6.8,
      "popularity": 77.77477,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Rise of the Guardians",
      "budget": 145000000,
      "revenue": 306941670,
      "vote_average": 7.1,
      "popularity": 61.788035,
      "genre": "Fantasy",
      "year": 2012.0
    },
    {
      "title": "Fun with Dick and Jane",
      "budget": 100000000,
      "revenue": 202026112,
      "vote_average": 5.9,
      "popularity": 25.159168,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "The Last Samurai",
      "budget": 140000000,
      "revenue": 456758981,
      "vote_average": 7.3,
      "popularity": 52.341226,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Exodus: Gods and Kings",
      "budget": 140000000,
      "revenue": 268031828,
      "vote_average": 5.6,
      "popularity": 101.599427,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Star Trek",
      "budget": 150000000,
      "revenue": 385680446,
      "vote_average": 7.4,
      "popularity": 73.616808,
      "genre": "Science Fiction",
      "year": 2009.0
    },
    {
      "title": "Spider-Man",
      "budget": 139000000,
      "revenue": 821708551,
      "vote_average": 6.8,
      "popularity": 82.502566,
      "genre": "Fantasy",
      "year": 2002.0
    },
    {
      "title": "How to Train Your Dragon 2",
      "budget": 145000000,
      "revenue": 609123048,
      "vote_average": 7.6,
      "popularity": 100.21391,
      "genre": "Fantasy",
      "year": 2014.0
    },
    {
      "title": "Gods of Egypt",
      "budget": 140000000,
      "revenue": 150680864,
      "vote_average": 5.3,
      "popularity": 56.257249,
      "genre": "Fantasy",
      "year": 2016.0
    },
    {
      "title": "Stealth",
      "budget": 135000000,
      "revenue": 76932943,
      "vote_average": 4.9,
      "popularity": 17.88953,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Watchmen",
      "budget": 130000000,
      "revenue": 185258983,
      "vote_average": 7.0,
      "popularity": 64.798873,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Lethal Weapon 4",
      "budget": 140000000,
      "revenue": 285444603,
      "vote_average": 6.3,
      "popularity": 24.855701,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Hulk",
      "budget": 137000000,
      "revenue": 245360480,
      "vote_average": 5.3,
      "popularity": 34.981698,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "G.I. Joe: Retaliation",
      "budget": 130000000,
      "revenue": 371876278,
      "vote_average": 5.4,
      "popularity": 59.325589,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "Sahara",
      "budget": 130000000,
      "revenue": 119269486,
      "vote_average": 5.7,
      "popularity": 21.605568,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Final Fantasy: The Spirits Within",
      "budget": 137000000,
      "revenue": 85131830,
      "vote_average": 5.9,
      "popularity": 26.074908,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Captain America: The First Avenger",
      "budget": 140000000,
      "revenue": 370569774,
      "vote_average": 6.6,
      "popularity": 74.506246,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The World Is Not Enough",
      "budget": 135000000,
      "revenue": 361832400,
      "vote_average": 6.0,
      "popularity": 39.604363,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "Master and Commander: The Far Side of the World",
      "budget": 150000000,
      "revenue": 212011111,
      "vote_average": 6.9,
      "popularity": 36.973031,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "The Twilight Saga: Breaking Dawn - Part 2",
      "budget": 120000000,
      "revenue": 829000000,
      "vote_average": 6.1,
      "popularity": 99.687084,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Happy Feet Two",
      "budget": 130000000,
      "revenue": 150406466,
      "vote_average": 5.8,
      "popularity": 17.7735,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "The Incredible Hulk",
      "budget": 150000000,
      "revenue": 163712074,
      "vote_average": 6.1,
      "popularity": 62.898336,
      "genre": "Science Fiction",
      "year": 2008.0
    },
    {
      "title": "The BFG",
      "budget": 140000000,
      "revenue": 183345589,
      "vote_average": 6.0,
      "popularity": 44.19092,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "The Revenant",
      "budget": 135000000,
      "revenue": 532950503,
      "vote_average": 7.3,
      "popularity": 100.635882,
      "genre": "Western",
      "year": 2015.0
    },
    {
      "title": "Turbo",
      "budget": 135000000,
      "revenue": 282570682,
      "vote_average": 6.1,
      "popularity": 44.765377,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Rango",
      "budget": 135000000,
      "revenue": 245724603,
      "vote_average": 6.6,
      "popularity": 29.91353,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "Penguins of Madagascar",
      "budget": 132000000,
      "revenue": 373552094,
      "vote_average": 6.5,
      "popularity": 84.366984,
      "genre": "Family",
      "year": 2014.0
    },
    {
      "title": "The Bourne Ultimatum",
      "budget": 70000000,
      "revenue": 442824138,
      "vote_average": 7.3,
      "popularity": 45.381501,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Kung Fu Panda",
      "budget": 130000000,
      "revenue": 631744560,
      "vote_average": 6.9,
      "popularity": 84.689648,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Ant-Man",
      "budget": 130000000,
      "revenue": 519311965,
      "vote_average": 7.0,
      "popularity": 120.09361,
      "genre": "Science Fiction",
      "year": 2015.0
    },
    {
      "title": "The Hunger Games: Catching Fire",
      "budget": 130000000,
      "revenue": 847423452,
      "vote_average": 7.4,
      "popularity": 76.310119,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "Home",
      "budget": 135000000,
      "revenue": 368871007,
      "vote_average": 6.8,
      "popularity": 63.473086,
      "genre": "Fantasy",
      "year": 2015.0
    },
    {
      "title": "War of the Worlds",
      "budget": 132000000,
      "revenue": 591739379,
      "vote_average": 6.2,
      "popularity": 48.572726,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Bad Boys II",
      "budget": 130000000,
      "revenue": 273339556,
      "vote_average": 6.3,
      "popularity": 38.068736,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "Puss in Boots",
      "budget": 130000000,
      "revenue": 554987477,
      "vote_average": 6.4,
      "popularity": 20.678787,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Salt",
      "budget": 110000000,
      "revenue": 293329073,
      "vote_average": 6.2,
      "popularity": 48.829437,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Noah",
      "budget": 125000000,
      "revenue": 362637473,
      "vote_average": 5.6,
      "popularity": 46.115758,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Adventures of Tintin",
      "budget": 130000000,
      "revenue": 371940071,
      "vote_average": 6.7,
      "popularity": 89.938296,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Harry Potter and the Prisoner of Azkaban",
      "budget": 130000000,
      "revenue": 789804554,
      "vote_average": 7.7,
      "popularity": 79.679601,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Australia",
      "budget": 130000000,
      "revenue": 49554002,
      "vote_average": 6.3,
      "popularity": 28.840997,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "After Earth",
      "budget": 130000000,
      "revenue": 243843127,
      "vote_average": 5.0,
      "popularity": 42.840582,
      "genre": "Science Fiction",
      "year": 2013.0
    },
    {
      "title": "Dinosaur",
      "budget": 127500000,
      "revenue": 354248063,
      "vote_average": 6.2,
      "popularity": 26.548594,
      "genre": "Animation",
      "year": 2000.0
    },
    {
      "title": "Night at the Museum: Secret of the Tomb",
      "budget": 127000000,
      "revenue": 349424282,
      "vote_average": 6.1,
      "popularity": 115.597753,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Megamind",
      "budget": 130000000,
      "revenue": 321887208,
      "vote_average": 6.7,
      "popularity": 68.757242,
      "genre": "Animation",
      "year": 2010.0
    },
    {
      "title": "Harry Potter and the Philosopher's Stone",
      "budget": 125000000,
      "revenue": 976475550,
      "vote_average": 7.5,
      "popularity": 109.984351,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "R.I.P.D.",
      "budget": 130000000,
      "revenue": 61648500,
      "vote_average": 5.4,
      "popularity": 39.448066,
      "genre": "Fantasy",
      "year": 2013.0
    },
    {
      "title": "Pirates of the Caribbean: The Curse of the Black Pearl",
      "budget": 140000000,
      "revenue": 655011224,
      "vote_average": 7.5,
      "popularity": 271.972889,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "The Hunger Games: Mockingjay - Part 1",
      "budget": 125000000,
      "revenue": 752100229,
      "vote_average": 6.6,
      "popularity": 206.227151,
      "genre": "Science Fiction",
      "year": 2014.0
    },
    {
      "title": "The Da Vinci Code",
      "budget": 125000000,
      "revenue": 767820459,
      "vote_average": 6.5,
      "popularity": 45.313197,
      "genre": "Thriller",
      "year": 2006.0
    },
    {
      "title": "Rio 2",
      "budget": 103000000,
      "revenue": 500188435,
      "vote_average": 6.3,
      "popularity": 42.40024,
      "genre": "Animation",
      "year": 2014.0
    },
    {
      "title": "X2",
      "budget": 110000000,
      "revenue": 407711549,
      "vote_average": 6.8,
      "popularity": 2.871739,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "Fast Five",
      "budget": 125000000,
      "revenue": 626137675,
      "vote_average": 7.1,
      "popularity": 7.255718,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Sherlock Holmes: A Game of Shadows",
      "budget": 125000000,
      "revenue": 334615000,
      "vote_average": 7.0,
      "popularity": 81.499621,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Clash of the Titans",
      "budget": 125000000,
      "revenue": 232713139,
      "vote_average": 5.6,
      "popularity": 47.686442,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Total Recall",
      "budget": 65000000,
      "revenue": 261317921,
      "vote_average": 7.1,
      "popularity": 43.129703,
      "genre": "Action",
      "year": 1990.0
    },
    {
      "title": "The 13th Warrior",
      "budget": 160000000,
      "revenue": 61698899,
      "vote_average": 6.4,
      "popularity": 27.220157,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "The Bourne Legacy",
      "budget": 130000000,
      "revenue": 276572938,
      "vote_average": 6.0,
      "popularity": 90.33681,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Batman & Robin",
      "budget": 125000000,
      "revenue": 238207122,
      "vote_average": 4.2,
      "popularity": 50.073575,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "How the Grinch Stole Christmas",
      "budget": 123000000,
      "revenue": 345141403,
      "vote_average": 6.2,
      "popularity": 45.419668,
      "genre": "Family",
      "year": 2000.0
    },
    {
      "title": "The Day After Tomorrow",
      "budget": 125000000,
      "revenue": 544272402,
      "vote_average": 6.2,
      "popularity": 41.380094,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Mission: Impossible II",
      "budget": 125000000,
      "revenue": 546388105,
      "vote_average": 5.9,
      "popularity": 54.931334,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "The Perfect Storm",
      "budget": 120000000,
      "revenue": 325756637,
      "vote_average": 6.2,
      "popularity": 25.752118,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Fantastic 4: Rise of the Silver Surfer",
      "budget": 130000000,
      "revenue": 289047763,
      "vote_average": 5.4,
      "popularity": 60.810723,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Life of Pi",
      "budget": 120000000,
      "revenue": 609016565,
      "vote_average": 7.2,
      "popularity": 51.328145,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Ghost Rider",
      "budget": 110000000,
      "revenue": 228738393,
      "vote_average": 5.2,
      "popularity": 46.834704,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "Jason Bourne",
      "budget": 120000000,
      "revenue": 415484914,
      "vote_average": 5.9,
      "popularity": 62.641286,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Charlie's Angels: Full Throttle",
      "budget": 120000000,
      "revenue": 259175788,
      "vote_average": 5.2,
      "popularity": 33.616115,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Prometheus",
      "budget": 130000000,
      "revenue": 403170142,
      "vote_average": 6.3,
      "popularity": 68.889395,
      "genre": "Science Fiction",
      "year": 2012.0
    },
    {
      "title": "Stuart Little 2",
      "budget": 120000000,
      "revenue": 169956806,
      "vote_average": 5.4,
      "popularity": 27.990284,
      "genre": "Family",
      "year": 2002.0
    },
    {
      "title": "Elysium",
      "budget": 115000000,
      "revenue": 286140700,
      "vote_average": 6.4,
      "popularity": 67.33767,
      "genre": "Science Fiction",
      "year": 2013.0
    },
    {
      "title": "The Chronicles of Riddick",
      "budget": 105000000,
      "revenue": 115772733,
      "vote_average": 6.3,
      "popularity": 27.835436,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "RoboCop",
      "budget": 120000000,
      "revenue": 242688965,
      "vote_average": 5.7,
      "popularity": 66.757869,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Speed Racer",
      "budget": 120000000,
      "revenue": 93945766,
      "vote_average": 5.7,
      "popularity": 17.060695,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "How Do You Know",
      "budget": 120000000,
      "revenue": 48668907,
      "vote_average": 4.9,
      "popularity": 11.137655,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Knight and Day",
      "budget": 117000000,
      "revenue": 261930431,
      "vote_average": 5.9,
      "popularity": 44.906918,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Oblivion",
      "budget": 120000000,
      "revenue": 286168572,
      "vote_average": 6.4,
      "popularity": 67.698004,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Star Wars: Episode III - Revenge of the Sith",
      "budget": 113000000,
      "revenue": 850000000,
      "vote_average": 7.1,
      "popularity": 44.108427,
      "genre": "Science Fiction",
      "year": 2005.0
    },
    {
      "title": "Star Wars: Episode II - Attack of the Clones",
      "budget": 120000000,
      "revenue": 649398328,
      "vote_average": 6.4,
      "popularity": 43.987061,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Monsters, Inc.",
      "budget": 115000000,
      "revenue": 562816256,
      "vote_average": 7.5,
      "popularity": 106.815545,
      "genre": "Animation",
      "year": 2001.0
    },
    {
      "title": "The Wolverine",
      "budget": 120000000,
      "revenue": 415440673,
      "vote_average": 6.3,
      "popularity": 15.953444,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Star Wars: Episode I - The Phantom Menace",
      "budget": 115000000,
      "revenue": 924317558,
      "vote_average": 6.3,
      "popularity": 54.035265,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "The Croods",
      "budget": 135000000,
      "revenue": 585178928,
      "vote_average": 6.8,
      "popularity": 64.183321,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "Asterix at the Olympic Games",
      "budget": 97250400,
      "revenue": 132900000,
      "vote_average": 5.0,
      "popularity": 20.344364,
      "genre": "Fantasy",
      "year": 2008.0
    },
    {
      "title": "Windtalkers",
      "budget": 115000000,
      "revenue": 77628265,
      "vote_average": 5.8,
      "popularity": 18.714197,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Huntsman: Winter's War",
      "budget": 115000000,
      "revenue": 164602163,
      "vote_average": 6.0,
      "popularity": 60.467984,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Teenage Mutant Ninja Turtles",
      "budget": 125000000,
      "revenue": 477200000,
      "vote_average": 5.8,
      "popularity": 143.350376,
      "genre": "Science Fiction",
      "year": 2014.0
    },
    {
      "title": "Gravity",
      "budget": 105000000,
      "revenue": 716392705,
      "vote_average": 7.3,
      "popularity": 110.153618,
      "genre": "Science Fiction",
      "year": 2013.0
    },
    {
      "title": "Dante's Peak",
      "budget": 116000000,
      "revenue": 178127760,
      "vote_average": 5.7,
      "popularity": 16.90444,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Teenage Mutant Ninja Turtles: Out of the Shadows",
      "budget": 135000000,
      "revenue": 245623848,
      "vote_average": 5.8,
      "popularity": 39.873791,
      "genre": "Fantasy",
      "year": 2016.0
    },
    {
      "title": "Fantastic Four",
      "budget": 120000000,
      "revenue": 167977596,
      "vote_average": 4.4,
      "popularity": 38.126095,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Night at the Museum",
      "budget": 110000000,
      "revenue": 574480841,
      "vote_average": 6.3,
      "popularity": 48.780039,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "San Andreas",
      "budget": 110000000,
      "revenue": 470490832,
      "vote_average": 6.0,
      "popularity": 100.412364,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Tomorrow Never Dies",
      "budget": 110000000,
      "revenue": 333011068,
      "vote_average": 6.0,
      "popularity": 42.887121,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "The Patriot",
      "budget": 110000000,
      "revenue": 215294342,
      "vote_average": 6.8,
      "popularity": 23.657284,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Ocean's Twelve",
      "budget": 110000000,
      "revenue": 362744280,
      "vote_average": 6.4,
      "popularity": 76.840712,
      "genre": "Thriller",
      "year": 2004.0
    },
    {
      "title": "Mr. & Mrs. Smith",
      "budget": 110000000,
      "revenue": 478207520,
      "vote_average": 6.5,
      "popularity": 44.635452,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Insurgent",
      "budget": 110000000,
      "revenue": 295238201,
      "vote_average": 6.2,
      "popularity": 103.718387,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "The Aviator",
      "budget": 116000000,
      "revenue": 102000000,
      "vote_average": 7.0,
      "popularity": 45.616098,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Gulliver's Travels",
      "budget": 112000000,
      "revenue": 237382724,
      "vote_average": 4.9,
      "popularity": 22.845143,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Green Hornet",
      "budget": 120000000,
      "revenue": 227817248,
      "vote_average": 5.5,
      "popularity": 31.703608,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "300: Rise of an Empire",
      "budget": 110000000,
      "revenue": 337580051,
      "vote_average": 6.1,
      "popularity": 71.510596,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "The Smurfs",
      "budget": 110000000,
      "revenue": 563749323,
      "vote_average": 5.5,
      "popularity": 36.65422,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "Home on the Range",
      "budget": 110000000,
      "revenue": 103951461,
      "vote_average": 5.7,
      "popularity": 19.625972,
      "genre": "Animation",
      "year": 2004.0
    },
    {
      "title": "Allegiant",
      "budget": 110000000,
      "revenue": 179246868,
      "vote_average": 5.9,
      "popularity": 86.105615,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "Real Steel",
      "budget": 110000000,
      "revenue": 299268508,
      "vote_average": 6.6,
      "popularity": 37.195046,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The Smurfs 2",
      "budget": 105000000,
      "revenue": 347434178,
      "vote_average": 5.5,
      "popularity": 32.473628,
      "genre": "Fantasy",
      "year": 2013.0
    },
    {
      "title": "Speed 2: Cruise Control",
      "budget": 160000000,
      "revenue": 164508066,
      "vote_average": 4.1,
      "popularity": 23.336875,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Ender's Game",
      "budget": 110000000,
      "revenue": 125537191,
      "vote_average": 6.6,
      "popularity": 45.94834,
      "genre": "Science Fiction",
      "year": 2013.0
    },
    {
      "title": "Live Free or Die Hard",
      "budget": 110000000,
      "revenue": 383531464,
      "vote_average": 6.4,
      "popularity": 48.93337,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "The Lord of the Rings: The Fellowship of the Ring",
      "budget": 93000000,
      "revenue": 871368364,
      "vote_average": 8.0,
      "popularity": 138.049577,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Around the World in 80 Days",
      "budget": 110000000,
      "revenue": 72178895,
      "vote_average": 5.7,
      "popularity": 22.643776,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Ali",
      "budget": 107000000,
      "revenue": 87713825,
      "vote_average": 6.7,
      "popularity": 18.866672,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "I, Robot",
      "budget": 120000000,
      "revenue": 347234916,
      "vote_average": 6.7,
      "popularity": 95.914473,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Kingdom of Heaven",
      "budget": 130000000,
      "revenue": 211643158,
      "vote_average": 6.6,
      "popularity": 44.490453,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Stuart Little",
      "budget": 133000000,
      "revenue": 300135367,
      "vote_average": 5.8,
      "popularity": 30.475297,
      "genre": "Animation",
      "year": 1999.0
    },
    {
      "title": "The Princess and the Frog",
      "budget": 105000000,
      "revenue": 267045765,
      "vote_average": 6.7,
      "popularity": 62.479574,
      "genre": "Romance",
      "year": 2009.0
    },
    {
      "title": "The Martian",
      "budget": 108000000,
      "revenue": 630161890,
      "vote_average": 7.6,
      "popularity": 167.93287,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Island",
      "budget": 126000000,
      "revenue": 162949164,
      "vote_average": 6.5,
      "popularity": 37.68056,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Town & Country",
      "budget": 90000000,
      "revenue": 10372291,
      "vote_average": 3.7,
      "popularity": 1.004579,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Gone in Sixty Seconds",
      "budget": 90000000,
      "revenue": 237202299,
      "vote_average": 6.1,
      "popularity": 52.995628,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Gladiator",
      "budget": 103000000,
      "revenue": 457640427,
      "vote_average": 7.9,
      "popularity": 95.301296,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Minority Report",
      "budget": 102000000,
      "revenue": 358372926,
      "vote_average": 7.1,
      "popularity": 65.948959,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Harry Potter and the Chamber of Secrets",
      "budget": 100000000,
      "revenue": 876688482,
      "vote_average": 7.4,
      "popularity": 132.397737,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Casino Royale",
      "budget": 150000000,
      "revenue": 599045960,
      "vote_average": 7.3,
      "popularity": 88.935165,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Planet of the Apes",
      "budget": 100000000,
      "revenue": 362211740,
      "vote_average": 5.6,
      "popularity": 51.188633,
      "genre": "Thriller",
      "year": 2001.0
    },
    {
      "title": "Terminator 2: Judgment Day",
      "budget": 100000000,
      "revenue": 520000000,
      "vote_average": 7.7,
      "popularity": 101.74155,
      "genre": "Action",
      "year": 1991.0
    },
    {
      "title": "Public Enemies",
      "budget": 80000000,
      "revenue": 214104620,
      "vote_average": 6.5,
      "popularity": 33.691694,
      "genre": "History",
      "year": 2009.0
    },
    {
      "title": "American Gangster",
      "budget": 100000000,
      "revenue": 266465037,
      "vote_average": 7.4,
      "popularity": 42.361215,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "True Lies",
      "budget": 115000000,
      "revenue": 378882411,
      "vote_average": 6.8,
      "popularity": 38.729418,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "The Taking of Pelham 1 2 3",
      "budget": 100000000,
      "revenue": 150166126,
      "vote_average": 6.2,
      "popularity": 40.597856,
      "genre": "Thriller",
      "year": 2009.0
    },
    {
      "title": "Little Fockers",
      "budget": 100000000,
      "revenue": 310650585,
      "vote_average": 5.4,
      "popularity": 32.389353,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Other Guys",
      "budget": 100000000,
      "revenue": 170432927,
      "vote_average": 6.1,
      "popularity": 24.399642,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Eraser",
      "budget": 100000000,
      "revenue": 242295562,
      "vote_average": 5.6,
      "popularity": 24.507987,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Django Unchained",
      "budget": 100000000,
      "revenue": 425368238,
      "vote_average": 7.8,
      "popularity": 82.121691,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "The Hunchback of Notre Dame",
      "budget": 100000000,
      "revenue": 100138851,
      "vote_average": 6.8,
      "popularity": 46.727941,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "The Emperor's New Groove",
      "budget": 100000000,
      "revenue": 169327687,
      "vote_average": 7.2,
      "popularity": 51.113717,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "The Expendables 2",
      "budget": 100000000,
      "revenue": 312573423,
      "vote_average": 6.1,
      "popularity": 53.732892,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "National Treasure",
      "budget": 100000000,
      "revenue": 347451894,
      "vote_average": 6.4,
      "popularity": 58.849256,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Eragon",
      "budget": 100000000,
      "revenue": 249288105,
      "vote_average": 4.9,
      "popularity": 30.863434,
      "genre": "Fantasy",
      "year": 2006.0
    },
    {
      "title": "Where the Wild Things Are",
      "budget": 100000000,
      "revenue": 100086793,
      "vote_average": 6.4,
      "popularity": 31.586215,
      "genre": "Family",
      "year": 2009.0
    },
    {
      "title": "Epic",
      "budget": 100000000,
      "revenue": 268426634,
      "vote_average": 6.4,
      "popularity": 36.711378,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "The Tourist",
      "budget": 100000000,
      "revenue": 278731369,
      "vote_average": 6.0,
      "popularity": 41.426678,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "End of Days",
      "budget": 100000000,
      "revenue": 211989043,
      "vote_average": 5.5,
      "popularity": 20.652943,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Blood Diamond",
      "budget": 100000000,
      "revenue": 170877916,
      "vote_average": 7.3,
      "popularity": 52.792678,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Wolf of Wall Street",
      "budget": 100000000,
      "revenue": 392000694,
      "vote_average": 7.9,
      "popularity": 95.007934,
      "genre": "Crime",
      "year": 2013.0
    },
    {
      "title": "Batman Forever",
      "budget": 100000000,
      "revenue": 336529144,
      "vote_average": 5.2,
      "popularity": 48.205606,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Starship Troopers",
      "budget": 105000000,
      "revenue": 121214377,
      "vote_average": 6.7,
      "popularity": 58.782359,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "Cloud Atlas",
      "budget": 102000000,
      "revenue": 130482868,
      "vote_average": 6.6,
      "popularity": 73.872343,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Legend of the Guardians: The Owls of Ga'Hoole",
      "budget": 80000000,
      "revenue": 140073390,
      "vote_average": 6.5,
      "popularity": 37.321848,
      "genre": "Animation",
      "year": 2010.0
    },
    {
      "title": "Catwoman",
      "budget": 100000000,
      "revenue": 82102379,
      "vote_average": 4.2,
      "popularity": 32.271938,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Hercules",
      "budget": 100000000,
      "revenue": 243400000,
      "vote_average": 5.6,
      "popularity": 76.842247,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Treasure Planet",
      "budget": 140000000,
      "revenue": 109578115,
      "vote_average": 7.2,
      "popularity": 38.924136,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Land of the Lost",
      "budget": 100000000,
      "revenue": 68688831,
      "vote_average": 5.3,
      "popularity": 19.38841,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "The Expendables 3",
      "budget": 90000000,
      "revenue": 206172544,
      "vote_average": 6.1,
      "popularity": 61.025639,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Point Break",
      "budget": 105000000,
      "revenue": 133718711,
      "vote_average": 5.5,
      "popularity": 33.507289,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "In the Heart of the Sea",
      "budget": 100000000,
      "revenue": 93820758,
      "vote_average": 6.5,
      "popularity": 50.767332,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "The Adventures of Pluto Nash",
      "budget": 100000000,
      "revenue": 7103973,
      "vote_average": 4.4,
      "popularity": 12.092241,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Green Zone",
      "budget": 100000000,
      "revenue": 94882889,
      "vote_average": 6.4,
      "popularity": 30.254021,
      "genre": "War",
      "year": 2010.0
    },
    {
      "title": "The Peanuts Movie",
      "budget": 99000000,
      "revenue": 246233113,
      "vote_average": 6.5,
      "popularity": 34.308098,
      "genre": "Animation",
      "year": 2015.0
    },
    {
      "title": "The Spanish Prisoner",
      "budget": 10000000,
      "revenue": 13835130,
      "vote_average": 7.1,
      "popularity": 3.091077,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "The Mummy Returns",
      "budget": 98000000,
      "revenue": 433013274,
      "vote_average": 6.0,
      "popularity": 41.862983,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Gangs of New York",
      "budget": 100000000,
      "revenue": 193772504,
      "vote_average": 7.1,
      "popularity": 46.160048,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Flowers of War",
      "budget": 94000000,
      "revenue": 95311434,
      "vote_average": 7.1,
      "popularity": 12.516546,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Surf's Up",
      "budget": 85000000,
      "revenue": 149044513,
      "vote_average": 5.9,
      "popularity": 23.230851,
      "genre": "Animation",
      "year": 2007.0
    },
    {
      "title": "The Stepford Wives",
      "budget": 90000000,
      "revenue": 102000000,
      "vote_average": 5.4,
      "popularity": 19.224754,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Black Hawk Down",
      "budget": 92000000,
      "revenue": 172989651,
      "vote_average": 7.2,
      "popularity": 44.455166,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The Fifth Element",
      "budget": 90000000,
      "revenue": 263920180,
      "vote_average": 7.3,
      "popularity": 109.528572,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "Sex and the City 2",
      "budget": 100000000,
      "revenue": 288347692,
      "vote_average": 5.4,
      "popularity": 18.325897,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Road to El Dorado",
      "budget": 95000000,
      "revenue": 76432727,
      "vote_average": 7.0,
      "popularity": 37.054554,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "Ice Age: Continental Drift",
      "budget": 95000000,
      "revenue": 877244782,
      "vote_average": 6.2,
      "popularity": 65.229868,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Cinderella",
      "budget": 95000000,
      "revenue": 543514353,
      "vote_average": 6.7,
      "popularity": 101.187052,
      "genre": "Romance",
      "year": 2015.0
    },
    {
      "title": "The Lovely Bones",
      "budget": 65000000,
      "revenue": 93525586,
      "vote_average": 6.6,
      "popularity": 29.257137,
      "genre": "Fantasy",
      "year": 2009.0
    },
    {
      "title": "Finding Nemo",
      "budget": 94000000,
      "revenue": 940335536,
      "vote_average": 7.6,
      "popularity": 85.688789,
      "genre": "Animation",
      "year": 2003.0
    },
    {
      "title": "The Lord of the Rings: The Return of the King",
      "budget": 94000000,
      "revenue": 1118888979,
      "vote_average": 8.1,
      "popularity": 123.630332,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "The Lord of the Rings: The Two Towers",
      "budget": 79000000,
      "revenue": 926287400,
      "vote_average": 8.0,
      "popularity": 106.914973,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Seventh Son",
      "budget": 95000000,
      "revenue": 114178613,
      "vote_average": 5.2,
      "popularity": 63.628459,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Lara Croft: Tomb Raider",
      "budget": 115000000,
      "revenue": 274703340,
      "vote_average": 5.7,
      "popularity": 41.498631,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Transcendence",
      "budget": 100000000,
      "revenue": 103039258,
      "vote_average": 5.9,
      "popularity": 58.991388,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Jurassic Park III",
      "budget": 93000000,
      "revenue": 368780809,
      "vote_average": 5.7,
      "popularity": 1.859364,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Rise of the Planet of the Apes",
      "budget": 93000000,
      "revenue": 482860185,
      "vote_average": 7.0,
      "popularity": 138.433168,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "The Spiderwick Chronicles",
      "budget": 90000000,
      "revenue": 162839667,
      "vote_average": 6.3,
      "popularity": 21.436682,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "A Good Day to Die Hard",
      "budget": 92000000,
      "revenue": 304654182,
      "vote_average": 5.2,
      "popularity": 65.402595,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Alamo",
      "budget": 145000000,
      "revenue": 25819961,
      "vote_average": 5.8,
      "popularity": 10.660441,
      "genre": "Western",
      "year": 2004.0
    },
    {
      "title": "The Incredibles",
      "budget": 92000000,
      "revenue": 631442092,
      "vote_average": 7.4,
      "popularity": 77.817571,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Cutthroat Island",
      "budget": 98000000,
      "revenue": 10017322,
      "vote_average": 5.7,
      "popularity": 7.029308,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Percy Jackson & the Olympians: The Lightning Thief",
      "budget": 95000000,
      "revenue": 226497209,
      "vote_average": 6.0,
      "popularity": 61.121717,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Men in Black",
      "budget": 90000000,
      "revenue": 589390539,
      "vote_average": 6.9,
      "popularity": 104.121555,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Toy Story 2",
      "budget": 90000000,
      "revenue": 497366869,
      "vote_average": 7.3,
      "popularity": 73.575118,
      "genre": "Animation",
      "year": 1999.0
    },
    {
      "title": "Unstoppable",
      "budget": 100000000,
      "revenue": 167805466,
      "vote_average": 6.3,
      "popularity": 37.698465,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Rush Hour 2",
      "budget": 90000000,
      "revenue": 347325802,
      "vote_average": 6.4,
      "popularity": 35.814765,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "What Lies Beneath",
      "budget": 100000000,
      "revenue": 155464351,
      "vote_average": 6.3,
      "popularity": 15.835672,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Cloudy with a Chance of Meatballs",
      "budget": 100000000,
      "revenue": 242988466,
      "vote_average": 6.5,
      "popularity": 46.781182,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "Ice Age: Dawn of the Dinosaurs",
      "budget": 90000000,
      "revenue": 886686817,
      "vote_average": 6.5,
      "popularity": 69.457898,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "The Secret Life of Walter Mitty",
      "budget": 90000000,
      "revenue": 188133322,
      "vote_average": 7.0,
      "popularity": 43.348022,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "Charlie's Angels",
      "budget": 92000000,
      "revenue": 264105545,
      "vote_average": 5.6,
      "popularity": 40.20395,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Departed",
      "budget": 90000000,
      "revenue": 289847354,
      "vote_average": 7.9,
      "popularity": 63.429157,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Mulan",
      "budget": 90000000,
      "revenue": 304320254,
      "vote_average": 7.6,
      "popularity": 67.427755,
      "genre": "Animation",
      "year": 1998.0
    },
    {
      "title": "Tropic Thunder",
      "budget": 92000000,
      "revenue": 188072649,
      "vote_average": 6.5,
      "popularity": 43.192048,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Girl with the Dragon Tattoo",
      "budget": 90000000,
      "revenue": 232617430,
      "vote_average": 7.2,
      "popularity": 47.651083,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "Die Hard: With a Vengeance",
      "budget": 90000000,
      "revenue": 366101666,
      "vote_average": 6.9,
      "popularity": 51.881077,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Sherlock Holmes",
      "budget": 90000000,
      "revenue": 524028679,
      "vote_average": 7.0,
      "popularity": 57.834787,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Ben-Hur",
      "budget": 100000000,
      "revenue": 94061311,
      "vote_average": 5.3,
      "popularity": 29.608322,
      "genre": "Drama",
      "year": 2016.0
    },
    {
      "title": "Atlantis: The Lost Empire",
      "budget": 120000000,
      "revenue": 186053725,
      "vote_average": 6.7,
      "popularity": 51.548589,
      "genre": "Animation",
      "year": 2001.0
    },
    {
      "title": "Valkyrie",
      "budget": 75000000,
      "revenue": 200276000,
      "vote_average": 6.7,
      "popularity": 38.832842,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "You Don't Mess with the Zohan",
      "budget": 90000000,
      "revenue": 201596308,
      "vote_average": 5.5,
      "popularity": 40.597344,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Pixels",
      "budget": 88000000,
      "revenue": 243637091,
      "vote_average": 5.6,
      "popularity": 140.849495,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "A.I. Artificial Intelligence",
      "budget": 100000000,
      "revenue": 235926552,
      "vote_average": 6.8,
      "popularity": 34.035114,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "The Haunted Mansion",
      "budget": 90000000,
      "revenue": 182290266,
      "vote_average": 5.2,
      "popularity": 16.302378,
      "genre": "Thriller",
      "year": 2003.0
    },
    {
      "title": "Contact",
      "budget": 90000000,
      "revenue": 171120329,
      "vote_average": 7.2,
      "popularity": 55.249434,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Hollow Man",
      "budget": 95000000,
      "revenue": 190213455,
      "vote_average": 5.6,
      "popularity": 28.200874,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Interpreter",
      "budget": 80000000,
      "revenue": 162944923,
      "vote_average": 6.2,
      "popularity": 18.69984,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Percy Jackson: Sea of Monsters",
      "budget": 90000000,
      "revenue": 174578751,
      "vote_average": 5.9,
      "popularity": 40.262261,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "Lara Croft Tomb Raider: The Cradle of Life",
      "budget": 95000000,
      "revenue": 156505388,
      "vote_average": 5.5,
      "popularity": 56.811056,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Now You See Me 2",
      "budget": 90000000,
      "revenue": 334901337,
      "vote_average": 6.7,
      "popularity": 51.535701,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "The Saint",
      "budget": 68000000,
      "revenue": 118063304,
      "vote_average": 5.9,
      "popularity": 20.913852,
      "genre": "Thriller",
      "year": 1997.0
    },
    {
      "title": "Spy Game",
      "budget": 92000000,
      "revenue": 143049560,
      "vote_average": 6.8,
      "popularity": 27.166757,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Mission to Mars",
      "budget": 90000000,
      "revenue": 60874615,
      "vote_average": 5.7,
      "popularity": 16.058284,
      "genre": "Science Fiction",
      "year": 2000.0
    },
    {
      "title": "Rio",
      "budget": 90000000,
      "revenue": 484635760,
      "vote_average": 6.5,
      "popularity": 46.200042,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "Bicentennial Man",
      "budget": 100000000,
      "revenue": 93700000,
      "vote_average": 6.9,
      "popularity": 24.939295,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Devil's Own",
      "budget": 90000000,
      "revenue": 140807547,
      "vote_average": 5.9,
      "popularity": 15.350451,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "K-19: The Widowmaker",
      "budget": 100000000,
      "revenue": 35168966,
      "vote_average": 6.1,
      "popularity": 15.625949,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Conan the Barbarian",
      "budget": 20000000,
      "revenue": 79114085,
      "vote_average": 6.6,
      "popularity": 31.802807,
      "genre": "Adventure",
      "year": 1982.0
    },
    {
      "title": "Cinderella Man",
      "budget": 88000000,
      "revenue": 108539911,
      "vote_average": 7.3,
      "popularity": 24.100863,
      "genre": "Romance",
      "year": 2005.0
    },
    {
      "title": "The Nutcracker: The Untold Story",
      "budget": 90000000,
      "revenue": 16178959,
      "vote_average": 5.4,
      "popularity": 3.593349,
      "genre": "Fantasy",
      "year": 2010.0
    },
    {
      "title": "Seabiscuit",
      "budget": 87000000,
      "revenue": 148336445,
      "vote_average": 6.7,
      "popularity": 14.824166,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Twister",
      "budget": 92000000,
      "revenue": 494471524,
      "vote_average": 6.1,
      "popularity": 32.079995,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Cast Away",
      "budget": 90000000,
      "revenue": 429632142,
      "vote_average": 7.5,
      "popularity": 57.739713,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "Happy Feet",
      "budget": 100000000,
      "revenue": 384335608,
      "vote_average": 5.9,
      "popularity": 37.272385,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "The Bourne Supremacy",
      "budget": 75000000,
      "revenue": 288500217,
      "vote_average": 7.2,
      "popularity": 53.213931,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Air Force One",
      "budget": 85000000,
      "revenue": 315156409,
      "vote_average": 6.2,
      "popularity": 36.38795,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Ocean's Eleven",
      "budget": 85000000,
      "revenue": 450717150,
      "vote_average": 7.2,
      "popularity": 60.929352,
      "genre": "Thriller",
      "year": 2001.0
    },
    {
      "title": "The Three Musketeers",
      "budget": 75000000,
      "revenue": 132274484,
      "vote_average": 5.6,
      "popularity": 36.605246,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Hotel Transylvania",
      "budget": 85000000,
      "revenue": 358375603,
      "vote_average": 6.8,
      "popularity": 56.257411,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Enchanted",
      "budget": 85000000,
      "revenue": 340487652,
      "vote_average": 6.6,
      "popularity": 29.21998,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Safe House",
      "budget": 85000000,
      "revenue": 208076205,
      "vote_average": 6.3,
      "popularity": 34.773106,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "102 Dalmatians",
      "budget": 85000000,
      "revenue": 183611771,
      "vote_average": 5.1,
      "popularity": 9.895061,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Tower Heist",
      "budget": 75000000,
      "revenue": 152930623,
      "vote_average": 5.8,
      "popularity": 36.743324,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The Holiday",
      "budget": 85000000,
      "revenue": 194168700,
      "vote_average": 6.7,
      "popularity": 44.967453,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Enemy of the State",
      "budget": 90000000,
      "revenue": 250649836,
      "vote_average": 6.7,
      "popularity": 41.207568,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "It's Complicated",
      "budget": 85000000,
      "revenue": 219103655,
      "vote_average": 6.2,
      "popularity": 16.479851,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Ocean's Thirteen",
      "budget": 85000000,
      "revenue": 311312624,
      "vote_average": 6.5,
      "popularity": 42.069993,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "Open Season",
      "budget": 85000000,
      "revenue": 197309027,
      "vote_average": 6.1,
      "popularity": 26.61951,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Divergent",
      "budget": 85000000,
      "revenue": 288747895,
      "vote_average": 6.9,
      "popularity": 80.316463,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Enemy at the Gates",
      "budget": 68000000,
      "revenue": 96976270,
      "vote_average": 7.2,
      "popularity": 41.273567,
      "genre": "War",
      "year": 2001.0
    },
    {
      "title": "The Rundown",
      "budget": 85000000,
      "revenue": 80916492,
      "vote_average": 6.4,
      "popularity": 24.107835,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "Last Action Hero",
      "budget": 85000000,
      "revenue": 137298489,
      "vote_average": 6.1,
      "popularity": 32.044191,
      "genre": "Adventure",
      "year": 1993.0
    },
    {
      "title": "Memoirs of a Geisha",
      "budget": 85000000,
      "revenue": 162242962,
      "vote_average": 7.3,
      "popularity": 16.595874,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Fast and the Furious: Tokyo Drift",
      "budget": 85000000,
      "revenue": 158468292,
      "vote_average": 6.1,
      "popularity": 8.282876,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Meet Joe Black",
      "budget": 90000000,
      "revenue": 142940100,
      "vote_average": 6.9,
      "popularity": 36.069611,
      "genre": "Fantasy",
      "year": 1998.0
    },
    {
      "title": "Collateral Damage",
      "budget": 85000000,
      "revenue": 78382433,
      "vote_average": 5.5,
      "popularity": 18.827753,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Mirror Mirror",
      "budget": 85000000,
      "revenue": 183018522,
      "vote_average": 5.5,
      "popularity": 48.126297,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Scott Pilgrim vs. the World",
      "budget": 60000000,
      "revenue": 47664559,
      "vote_average": 7.2,
      "popularity": 38.885195,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "The Core",
      "budget": 60000000,
      "revenue": 74208267,
      "vote_average": 5.4,
      "popularity": 29.211255,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Nutty Professor II: The Klumps",
      "budget": 84000000,
      "revenue": 123307945,
      "vote_average": 4.7,
      "popularity": 17.783361,
      "genre": "Fantasy",
      "year": 2000.0
    },
    {
      "title": "Scooby-Doo",
      "budget": 84000000,
      "revenue": 275650703,
      "vote_average": 5.4,
      "popularity": 31.435539,
      "genre": "Mystery",
      "year": 2002.0
    },
    {
      "title": "Dredd",
      "budget": 50000000,
      "revenue": 41037742,
      "vote_average": 6.6,
      "popularity": 57.673932,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Click",
      "budget": 82500000,
      "revenue": 237681299,
      "vote_average": 6.0,
      "popularity": 41.176631,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Creepshow",
      "budget": 8000000,
      "revenue": 21028755,
      "vote_average": 6.7,
      "popularity": 13.661289,
      "genre": "Horror",
      "year": 1982.0
    },
    {
      "title": "Cats & Dogs 2 : The Revenge of Kitty Galore",
      "budget": 85000000,
      "revenue": 112483764,
      "vote_average": 4.9,
      "popularity": 11.77398,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Jumper",
      "budget": 85000000,
      "revenue": 222231186,
      "vote_average": 5.9,
      "popularity": 21.218,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Hellboy II: The Golden Army",
      "budget": 85000000,
      "revenue": 160388063,
      "vote_average": 6.5,
      "popularity": 58.57976,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Zodiac",
      "budget": 65000000,
      "revenue": 84785914,
      "vote_average": 7.3,
      "popularity": 51.970905,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "The 6th Day",
      "budget": 82000000,
      "revenue": 96085477,
      "vote_average": 5.7,
      "popularity": 18.447479,
      "genre": "Science Fiction",
      "year": 2000.0
    },
    {
      "title": "Bruce Almighty",
      "budget": 80000000,
      "revenue": 484572835,
      "vote_average": 6.4,
      "popularity": 109.684788,
      "genre": "Fantasy",
      "year": 2003.0
    },
    {
      "title": "The Expendables",
      "budget": 80000000,
      "revenue": 274470394,
      "vote_average": 6.0,
      "popularity": 77.580661,
      "genre": "Thriller",
      "year": 2010.0
    },
    {
      "title": "Mission: Impossible",
      "budget": 80000000,
      "revenue": 457696359,
      "vote_average": 6.7,
      "popularity": 75.290998,
      "genre": "Adventure",
      "year": 1996.0
    },
    {
      "title": "The Hunger Games",
      "budget": 75000000,
      "revenue": 691210692,
      "vote_average": 6.9,
      "popularity": 68.550698,
      "genre": "Science Fiction",
      "year": 2012.0
    },
    {
      "title": "The Hangover Part II",
      "budget": 80000000,
      "revenue": 254455986,
      "vote_average": 6.2,
      "popularity": 58.040149,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Batman Returns",
      "budget": 80000000,
      "revenue": 280000000,
      "vote_average": 6.6,
      "popularity": 59.113174,
      "genre": "Action",
      "year": 1992.0
    },
    {
      "title": "Over the Hedge",
      "budget": 80000000,
      "revenue": 343397247,
      "vote_average": 6.3,
      "popularity": 36.32705,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Lilo & Stitch",
      "budget": 80000000,
      "revenue": 145771527,
      "vote_average": 7.1,
      "popularity": 55.659988,
      "genre": "Animation",
      "year": 2002.0
    },
    {
      "title": "Charlotte's Web",
      "budget": 85000000,
      "revenue": 144000000,
      "vote_average": 5.8,
      "popularity": 14.132583,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Deep Impact",
      "budget": 75000000,
      "revenue": 140464664,
      "vote_average": 5.9,
      "popularity": 34.070054,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "The Longest Yard",
      "budget": 82000000,
      "revenue": 190320568,
      "vote_average": 6.2,
      "popularity": 26.065735,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Alvin and the Chipmunks: Chipwrecked",
      "budget": 75000000,
      "revenue": 342695435,
      "vote_average": 5.4,
      "popularity": 23.473004,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Grown Ups 2",
      "budget": 80000000,
      "revenue": 246984278,
      "vote_average": 5.8,
      "popularity": 45.589568,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Get Smart",
      "budget": 80000000,
      "revenue": 230685453,
      "vote_average": 6.0,
      "popularity": 23.496054,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Something's Gotta Give",
      "budget": 80000000,
      "revenue": 266728738,
      "vote_average": 6.3,
      "popularity": 16.939441,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Shutter Island",
      "budget": 80000000,
      "revenue": 294804195,
      "vote_average": 7.8,
      "popularity": 81.914696,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Four Christmases",
      "budget": 80000000,
      "revenue": 163733697,
      "vote_average": 5.3,
      "popularity": 19.500893,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Robots",
      "budget": 75000000,
      "revenue": 260696994,
      "vote_average": 6.0,
      "popularity": 29.558157,
      "genre": "Animation",
      "year": 2005.0
    },
    {
      "title": "Face\/Off",
      "budget": 80000000,
      "revenue": 245676146,
      "vote_average": 6.8,
      "popularity": 46.075037,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Bedtime Stories",
      "budget": 80000000,
      "revenue": 212874442,
      "vote_average": 5.9,
      "popularity": 23.531721,
      "genre": "Fantasy",
      "year": 2008.0
    },
    {
      "title": "Road to Perdition",
      "budget": 80000000,
      "revenue": 181001478,
      "vote_average": 7.3,
      "popularity": 49.078546,
      "genre": "Thriller",
      "year": 2002.0
    },
    {
      "title": "Just Go with It",
      "budget": 80000000,
      "revenue": 214918407,
      "vote_average": 6.3,
      "popularity": 37.02665,
      "genre": "Romance",
      "year": 2011.0
    },
    {
      "title": "Con Air",
      "budget": 75000000,
      "revenue": 224012234,
      "vote_average": 6.5,
      "popularity": 45.154631,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Eagle Eye",
      "budget": 80000000,
      "revenue": 178066569,
      "vote_average": 6.3,
      "popularity": 46.887983,
      "genre": "Mystery",
      "year": 2008.0
    },
    {
      "title": "Cold Mountain",
      "budget": 79000000,
      "revenue": 173013509,
      "vote_average": 6.7,
      "popularity": 24.598479,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "The Book of Eli",
      "budget": 80000000,
      "revenue": 157107755,
      "vote_average": 6.6,
      "popularity": 32.363538,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Flubber",
      "budget": 80000000,
      "revenue": 177977226,
      "vote_average": 5.3,
      "popularity": 11.50396,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "The Haunting",
      "budget": 80000000,
      "revenue": 91188905,
      "vote_average": 5.2,
      "popularity": 19.375768,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "Space Jam",
      "budget": 80000000,
      "revenue": 250200000,
      "vote_average": 6.5,
      "popularity": 36.125715,
      "genre": "Animation",
      "year": 1996.0
    },
    {
      "title": "The Day the Earth Stood Still",
      "budget": 80000000,
      "revenue": 233093859,
      "vote_average": 5.2,
      "popularity": 41.890722,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Conspiracy Theory",
      "budget": 75000000,
      "revenue": 136982834,
      "vote_average": 6.5,
      "popularity": 22.179658,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Fury",
      "budget": 68000000,
      "revenue": 211817906,
      "vote_average": 7.4,
      "popularity": 139.575085,
      "genre": "War",
      "year": 2014.0
    },
    {
      "title": "Six Days Seven Nights",
      "budget": 70000000,
      "revenue": 164000000,
      "vote_average": 5.6,
      "popularity": 18.264635,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Yogi Bear",
      "budget": 80000000,
      "revenue": 201584141,
      "vote_average": 5.2,
      "popularity": 11.187696,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Spirit: Stallion of the Cimarron",
      "budget": 80000000,
      "revenue": 122563539,
      "vote_average": 7.4,
      "popularity": 41.670544,
      "genre": "Western",
      "year": 2002.0
    },
    {
      "title": "Zookeeper",
      "budget": 80000000,
      "revenue": 169852759,
      "vote_average": 5.3,
      "popularity": 27.46264,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Lost in Space",
      "budget": 80000000,
      "revenue": 136159423,
      "vote_average": 5.0,
      "popularity": 17.455024,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "The Manchurian Candidate",
      "budget": 80000000,
      "revenue": 96105964,
      "vote_average": 6.2,
      "popularity": 21.394281,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Hotel Transylvania 2",
      "budget": 80000000,
      "revenue": 473226958,
      "vote_average": 6.7,
      "popularity": 61.692197,
      "genre": "Animation",
      "year": 2015.0
    },
    {
      "title": "Fantasia 2000",
      "budget": 80000000,
      "revenue": 90874570,
      "vote_average": 7.0,
      "popularity": 14.530946,
      "genre": "Animation",
      "year": 1999.0
    },
    {
      "title": "The Time Machine",
      "budget": 80000000,
      "revenue": 123729176,
      "vote_average": 5.8,
      "popularity": 25.978555,
      "genre": "Science Fiction",
      "year": 2002.0
    },
    {
      "title": "Swordfish",
      "budget": 102000000,
      "revenue": 147080413,
      "vote_average": 6.1,
      "popularity": 36.788745,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The Legend of Zorro",
      "budget": 75000000,
      "revenue": 142400065,
      "vote_average": 5.9,
      "popularity": 31.054334,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "What Dreams May Come",
      "budget": 85000000,
      "revenue": 71485043,
      "vote_average": 6.8,
      "popularity": 21.891078,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "The Brothers Grimm",
      "budget": 88000000,
      "revenue": 105316267,
      "vote_average": 5.6,
      "popularity": 40.138009,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Mars Attacks!",
      "budget": 70000000,
      "revenue": 101371017,
      "vote_average": 6.1,
      "popularity": 44.090535,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Surrogates",
      "budget": 80000000,
      "revenue": 122444772,
      "vote_average": 5.9,
      "popularity": 36.664991,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Thirteen Days",
      "budget": 80000000,
      "revenue": 34566746,
      "vote_average": 6.9,
      "popularity": 18.26121,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Daylight",
      "budget": 80000000,
      "revenue": 159212469,
      "vote_average": 5.8,
      "popularity": 16.681269,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Walking With Dinosaurs",
      "budget": 80000000,
      "revenue": 126546518,
      "vote_average": 5.2,
      "popularity": 10.088006,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Battlefield Earth",
      "budget": 44000000,
      "revenue": 21400000,
      "vote_average": 3.0,
      "popularity": 7.89147,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Looney Tunes: Back in Action",
      "budget": 80000000,
      "revenue": 68514844,
      "vote_average": 5.6,
      "popularity": 16.715631,
      "genre": "Animation",
      "year": 2003.0
    },
    {
      "title": "Nine",
      "budget": 80000000,
      "revenue": 53825515,
      "vote_average": 5.1,
      "popularity": 9.357734,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Timeline",
      "budget": 80000000,
      "revenue": 19480739,
      "vote_average": 5.4,
      "popularity": 11.22268,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "The Postman",
      "budget": 80000000,
      "revenue": 17626234,
      "vote_average": 6.1,
      "popularity": 14.564667,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Babe: Pig in the City",
      "budget": 90000000,
      "revenue": 69131860,
      "vote_average": 5.2,
      "popularity": 11.356079,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "The Last Witch Hunter",
      "budget": 90000000,
      "revenue": 146936910,
      "vote_average": 5.7,
      "popularity": 52.612025,
      "genre": "Fantasy",
      "year": 2015.0
    },
    {
      "title": "Red Planet",
      "budget": 80000000,
      "revenue": 33463969,
      "vote_average": 5.4,
      "popularity": 13.800656,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "Arthur and the Invisibles",
      "budget": 86000000,
      "revenue": 107944236,
      "vote_average": 6.0,
      "popularity": 27.097932,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "A Sound of Thunder",
      "budget": 80000000,
      "revenue": 5989640,
      "vote_average": 4.8,
      "popularity": 7.342892,
      "genre": "Thriller",
      "year": 2005.0
    },
    {
      "title": "Pompeii",
      "budget": 130000000,
      "revenue": 117831631,
      "vote_average": 5.2,
      "popularity": 50.561849,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "A Beautiful Mind",
      "budget": 60000000,
      "revenue": 313542341,
      "vote_average": 7.7,
      "popularity": 59.248437,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "The Lion King",
      "budget": 45000000,
      "revenue": 788241776,
      "vote_average": 8.0,
      "popularity": 90.457886,
      "genre": "Family",
      "year": 1994.0
    },
    {
      "title": "Journey 2: The Mysterious Island",
      "budget": 79000000,
      "revenue": 355692760,
      "vote_average": 5.8,
      "popularity": 40.723459,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Cloudy with a Chance of Meatballs 2",
      "budget": 78000000,
      "revenue": 248384621,
      "vote_average": 6.4,
      "popularity": 41.247402,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Red Dragon",
      "budget": 78000000,
      "revenue": 209196298,
      "vote_average": 6.7,
      "popularity": 10.083905,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "Hidalgo",
      "budget": 100000000,
      "revenue": 108103450,
      "vote_average": 6.5,
      "popularity": 16.759252,
      "genre": "Western",
      "year": 2004.0
    },
    {
      "title": "Jack and Jill",
      "budget": 79000000,
      "revenue": 149673788,
      "vote_average": 4.1,
      "popularity": 22.132418,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "2 Fast 2 Furious",
      "budget": 76000000,
      "revenue": 236350661,
      "vote_average": 6.2,
      "popularity": 10.520961,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "The Little Prince",
      "budget": 64000000,
      "revenue": 97571250,
      "vote_average": 7.6,
      "popularity": 35.384423,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "The Invasion",
      "budget": 80000000,
      "revenue": 15071514,
      "vote_average": 5.7,
      "popularity": 15.673154,
      "genre": "Science Fiction",
      "year": 2007.0
    },
    {
      "title": "The Adventures of Rocky & Bullwinkle",
      "budget": 76000000,
      "revenue": 35134820,
      "vote_average": 3.9,
      "popularity": 8.981427,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Secret Life of Pets",
      "budget": 75000000,
      "revenue": 875958308,
      "vote_average": 5.9,
      "popularity": 31.482872,
      "genre": "Animation",
      "year": 2016.0
    },
    {
      "title": "The League of Extraordinary Gentlemen",
      "budget": 78000000,
      "revenue": 179265204,
      "vote_average": 5.7,
      "popularity": 47.436675,
      "genre": "Fantasy",
      "year": 2003.0
    },
    {
      "title": "Despicable Me 2",
      "budget": 76000000,
      "revenue": 970761885,
      "vote_average": 7.0,
      "popularity": 136.886704,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Independence Day",
      "budget": 75000000,
      "revenue": 816969268,
      "vote_average": 6.7,
      "popularity": 60.442593,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "The Lost World: Jurassic Park",
      "budget": 73000000,
      "revenue": 229074524,
      "vote_average": 6.2,
      "popularity": 2.502487,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "Madagascar",
      "budget": 75000000,
      "revenue": 532680671,
      "vote_average": 6.6,
      "popularity": 48.110909,
      "genre": "Family",
      "year": 2005.0
    },
    {
      "title": "Children of Men",
      "budget": 76000000,
      "revenue": 69959751,
      "vote_average": 7.4,
      "popularity": 35.387874,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "X-Men",
      "budget": 75000000,
      "revenue": 296339527,
      "vote_average": 6.8,
      "popularity": 4.66891,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "Wanted",
      "budget": 75000000,
      "revenue": 258270008,
      "vote_average": 6.4,
      "popularity": 73.82289,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Rock",
      "budget": 75000000,
      "revenue": 335062621,
      "vote_average": 6.9,
      "popularity": 51.469576,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Ice Age: The Meltdown",
      "budget": 80000000,
      "revenue": 660940780,
      "vote_average": 6.5,
      "popularity": 85.115058,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "50 First Dates",
      "budget": 75000000,
      "revenue": 196482882,
      "vote_average": 6.6,
      "popularity": 61.437586,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Hairspray",
      "budget": 50000000,
      "revenue": 90450008,
      "vote_average": 6.5,
      "popularity": 31.160542,
      "genre": "Family",
      "year": 2007.0
    },
    {
      "title": "Exorcist: The Beginning",
      "budget": 80000000,
      "revenue": 78000586,
      "vote_average": 4.7,
      "popularity": 15.761384,
      "genre": "Horror",
      "year": 2004.0
    },
    {
      "title": "Now You See Me",
      "budget": 75000000,
      "revenue": 117698894,
      "vote_average": 7.3,
      "popularity": 71.124686,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Grown Ups",
      "budget": 80000000,
      "revenue": 271430189,
      "vote_average": 6.0,
      "popularity": 38.864027,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Terminal",
      "budget": 60000000,
      "revenue": 219417255,
      "vote_average": 7.0,
      "popularity": 57.753914,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Hotel for Dogs",
      "budget": 35000000,
      "revenue": 73034460,
      "vote_average": 5.7,
      "popularity": 13.25753,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Vertical Limit",
      "budget": 75000000,
      "revenue": 215663859,
      "vote_average": 5.9,
      "popularity": 13.318744,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Charlie Wilson's War",
      "budget": 75000000,
      "revenue": 119000410,
      "vote_average": 6.5,
      "popularity": 18.70031,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Shark Tale",
      "budget": 75000000,
      "revenue": 367275019,
      "vote_average": 5.8,
      "popularity": 47.094369,
      "genre": "Animation",
      "year": 2004.0
    },
    {
      "title": "Dreamgirls",
      "budget": 70000000,
      "revenue": 154937680,
      "vote_average": 6.6,
      "popularity": 14.486311,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Be Cool",
      "budget": 53000000,
      "revenue": 95226116,
      "vote_average": 5.4,
      "popularity": 18.61472,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Munich",
      "budget": 70000000,
      "revenue": 130358911,
      "vote_average": 6.9,
      "popularity": 29.035222,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Tears of the Sun",
      "budget": 70000000,
      "revenue": 85632458,
      "vote_average": 6.4,
      "popularity": 27.055085,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Killers",
      "budget": 75000000,
      "revenue": 98159963,
      "vote_average": 5.7,
      "popularity": 23.004607,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "The Man from U.N.C.L.E.",
      "budget": 75000000,
      "revenue": 108145109,
      "vote_average": 7.1,
      "popularity": 48.744209,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Spanglish",
      "budget": 80000000,
      "revenue": 55041367,
      "vote_average": 5.8,
      "popularity": 14.209329,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Monster House",
      "budget": 75000000,
      "revenue": 140175006,
      "vote_average": 6.3,
      "popularity": 36.368839,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "Bandits",
      "budget": 75000000,
      "revenue": 67631903,
      "vote_average": 6.2,
      "popularity": 24.353302,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "First Knight",
      "budget": 55000000,
      "revenue": 127600435,
      "vote_average": 5.9,
      "popularity": 19.143321,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Immortals",
      "budget": 75000000,
      "revenue": 226904017,
      "vote_average": 5.7,
      "popularity": 37.917002,
      "genre": "Fantasy",
      "year": 2011.0
    },
    {
      "title": "Hostage",
      "budget": 52000000,
      "revenue": 77944725,
      "vote_average": 6.2,
      "popularity": 23.663713,
      "genre": "Mystery",
      "year": 2005.0
    },
    {
      "title": "Titan A.E.",
      "budget": 75000000,
      "revenue": 36754634,
      "vote_average": 6.3,
      "popularity": 14.44381,
      "genre": "Animation",
      "year": 2000.0
    },
    {
      "title": "Hollywood Homicide",
      "budget": 75000000,
      "revenue": 51142659,
      "vote_average": 5.0,
      "popularity": 10.605084,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Soldier",
      "budget": 75000000,
      "revenue": 14567883,
      "vote_average": 6.1,
      "popularity": 11.873856,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Monkeybone",
      "budget": 75000000,
      "revenue": 5409517,
      "vote_average": 4.3,
      "popularity": 8.098369,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Flight of the Phoenix",
      "budget": 45000000,
      "revenue": 21009180,
      "vote_average": 5.7,
      "popularity": 20.374308,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Unbreakable",
      "budget": 75000000,
      "revenue": 248118121,
      "vote_average": 6.9,
      "popularity": 42.006908,
      "genre": "Science Fiction",
      "year": 2000.0
    },
    {
      "title": "Minions",
      "budget": 74000000,
      "revenue": 1156730962,
      "vote_average": 6.4,
      "popularity": 875.581305,
      "genre": "Family",
      "year": 2015.0
    },
    {
      "title": "Sucker Punch",
      "budget": 82000000,
      "revenue": 89792502,
      "vote_average": 5.9,
      "popularity": 39.127082,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Snake Eyes",
      "budget": 73000000,
      "revenue": 103891409,
      "vote_average": 5.8,
      "popularity": 20.790703,
      "genre": "Crime",
      "year": 1998.0
    },
    {
      "title": "Sphere",
      "budget": 75000000,
      "revenue": 13100000,
      "vote_average": 5.8,
      "popularity": 18.65988,
      "genre": "Science Fiction",
      "year": 1998.0
    },
    {
      "title": "The Angry Birds Movie",
      "budget": 73000000,
      "revenue": 349779543,
      "vote_average": 5.9,
      "popularity": 45.720894,
      "genre": "Family",
      "year": 2016.0
    },
    {
      "title": "Fool's Gold",
      "budget": 70000000,
      "revenue": 111231041,
      "vote_average": 5.4,
      "popularity": 21.789615,
      "genre": "Romance",
      "year": 2008.0
    },
    {
      "title": "Funny People",
      "budget": 75000000,
      "revenue": 61458982,
      "vote_average": 5.7,
      "popularity": 20.199057,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Kingdom",
      "budget": 70000000,
      "revenue": 86658558,
      "vote_average": 6.5,
      "popularity": 26.123705,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "Talladega Nights: The Ballad of Ricky Bobby",
      "budget": 72500000,
      "revenue": 162966177,
      "vote_average": 6.2,
      "popularity": 12.599836,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Dr. Dolittle 2",
      "budget": 70000000,
      "revenue": 176104344,
      "vote_average": 4.9,
      "popularity": 13.543053,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Braveheart",
      "budget": 72000000,
      "revenue": 210000000,
      "vote_average": 7.7,
      "popularity": 60.722162,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Jarhead",
      "budget": 72000000,
      "revenue": 96889998,
      "vote_average": 6.6,
      "popularity": 32.227223,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Simpsons Movie",
      "budget": 75000000,
      "revenue": 527068851,
      "vote_average": 6.9,
      "popularity": 46.875375,
      "genre": "Animation",
      "year": 2007.0
    },
    {
      "title": "The Majestic",
      "budget": 72000000,
      "revenue": 37317558,
      "vote_average": 6.6,
      "popularity": 11.215702,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Driven",
      "budget": 94000000,
      "revenue": 54744738,
      "vote_average": 4.5,
      "popularity": 8.468586,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Two Brothers",
      "budget": 74500000,
      "revenue": 62172050,
      "vote_average": 6.9,
      "popularity": 8.884318,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "The Village",
      "budget": 60000000,
      "revenue": 256697520,
      "vote_average": 6.2,
      "popularity": 27.491891,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Doctor Dolittle",
      "budget": 71000000,
      "revenue": 294456605,
      "vote_average": 5.4,
      "popularity": 21.462935,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Signs",
      "budget": 72000000,
      "revenue": 408247917,
      "vote_average": 6.4,
      "popularity": 28.848187,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Shrek 2",
      "budget": 150000000,
      "revenue": 919838758,
      "vote_average": 6.7,
      "popularity": 47.320801,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Cars",
      "budget": 120000000,
      "revenue": 461983149,
      "vote_average": 6.6,
      "popularity": 82.643036,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "Runaway Bride",
      "budget": 70000000,
      "revenue": 309457509,
      "vote_average": 5.7,
      "popularity": 20.230535,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "xXx",
      "budget": 70000000,
      "revenue": 277448382,
      "vote_average": 5.8,
      "popularity": 46.217769,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "The SpongeBob Movie: Sponge Out of Water",
      "budget": 74000000,
      "revenue": 311594032,
      "vote_average": 5.8,
      "popularity": 36.952268,
      "genre": "Animation",
      "year": 2015.0
    },
    {
      "title": "Ransom",
      "budget": 80000000,
      "revenue": 309492681,
      "vote_average": 6.4,
      "popularity": 16.411345,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Inglourious Basterds",
      "budget": 70000000,
      "revenue": 319131050,
      "vote_average": 7.9,
      "popularity": 72.595961,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Hook",
      "budget": 70000000,
      "revenue": 300854823,
      "vote_average": 6.6,
      "popularity": 33.648404,
      "genre": "Adventure",
      "year": 1991.0
    },
    {
      "title": "Die Hard 2",
      "budget": 70000000,
      "revenue": 240031094,
      "vote_average": 6.6,
      "popularity": 57.69847,
      "genre": "Action",
      "year": 1990.0
    },
    {
      "title": "S.W.A.T.",
      "budget": 80000000,
      "revenue": 116643346,
      "vote_average": 5.8,
      "popularity": 34.052253,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Vanilla Sky",
      "budget": 68000000,
      "revenue": 203388341,
      "vote_average": 6.5,
      "popularity": 27.299301,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Lady in the Water",
      "budget": 75000000,
      "revenue": 42285169,
      "vote_average": 5.3,
      "popularity": 20.219385,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "AVP: Alien vs. Predator",
      "budget": 70000000,
      "revenue": 171183863,
      "vote_average": 5.5,
      "popularity": 42.957216,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Alvin and the Chipmunks: The Squeakquel",
      "budget": 75000000,
      "revenue": 443140005,
      "vote_average": 5.4,
      "popularity": 29.412262,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "We Were Soldiers",
      "budget": 75000000,
      "revenue": 114660784,
      "vote_average": 6.7,
      "popularity": 19.708731,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Olympus Has Fallen",
      "budget": 70000000,
      "revenue": 161025640,
      "vote_average": 6.2,
      "popularity": 59.428223,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Star Trek: Insurrection",
      "budget": 70000000,
      "revenue": 118000000,
      "vote_average": 6.3,
      "popularity": 19.711951,
      "genre": "Science Fiction",
      "year": 1998.0
    },
    {
      "title": "Battle: Los Angeles",
      "budget": 70000000,
      "revenue": 202466756,
      "vote_average": 5.5,
      "popularity": 49.199234,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Big Fish",
      "budget": 70000000,
      "revenue": 122919055,
      "vote_average": 7.6,
      "popularity": 46.199482,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "War Horse",
      "budget": 66000000,
      "revenue": 177584879,
      "vote_average": 7.0,
      "popularity": 29.505574,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Monuments Men",
      "budget": 70000000,
      "revenue": 154984035,
      "vote_average": 5.8,
      "popularity": 43.873266,
      "genre": "War",
      "year": 2014.0
    },
    {
      "title": "The Abyss",
      "budget": 70000000,
      "revenue": 90000098,
      "vote_average": 7.1,
      "popularity": 24.961625,
      "genre": "Adventure",
      "year": 1989.0
    },
    {
      "title": "Wall Street: Money Never Sleeps",
      "budget": 70000000,
      "revenue": 134748021,
      "vote_average": 5.8,
      "popularity": 23.25645,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Dracula Untold",
      "budget": 70000000,
      "revenue": 215529201,
      "vote_average": 6.2,
      "popularity": 64.457947,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "The Siege",
      "budget": 70000000,
      "revenue": 116672912,
      "vote_average": 6.0,
      "popularity": 20.089933,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Stardust",
      "budget": 70000000,
      "revenue": 135560026,
      "vote_average": 7.1,
      "popularity": 48.032734,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Seven Years in Tibet",
      "budget": 70000000,
      "revenue": 131457682,
      "vote_average": 7.0,
      "popularity": 16.92991,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "The Dilemma",
      "budget": 70000000,
      "revenue": 67112664,
      "vote_average": 5.2,
      "popularity": 14.780634,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Bad Company",
      "budget": 70000000,
      "revenue": 65977295,
      "vote_average": 5.4,
      "popularity": 14.086292,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Doom",
      "budget": 60000000,
      "revenue": 55987321,
      "vote_average": 5.0,
      "popularity": 29.261348,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "I Spy",
      "budget": 70000000,
      "revenue": 33561137,
      "vote_average": 5.2,
      "popularity": 13.267631,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Underworld: Awakening",
      "budget": 70000000,
      "revenue": 160112671,
      "vote_average": 6.1,
      "popularity": 58.401204,
      "genre": "Fantasy",
      "year": 2012.0
    },
    {
      "title": "Rock of Ages",
      "budget": 75000000,
      "revenue": 59418613,
      "vote_average": 6.0,
      "popularity": 23.515938,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Hart's War",
      "budget": 70000000,
      "revenue": 32287044,
      "vote_average": 5.9,
      "popularity": 14.244518,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Killer Elite",
      "budget": 66000000,
      "revenue": 57777106,
      "vote_average": 6.1,
      "popularity": 29.501489,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Ballistic: Ecks vs. Sever",
      "budget": 70000000,
      "revenue": 19924033,
      "vote_average": 4.3,
      "popularity": 8.37378,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Hard Rain",
      "budget": 70000000,
      "revenue": 19870567,
      "vote_average": 5.5,
      "popularity": 10.930537,
      "genre": "Thriller",
      "year": 1998.0
    },
    {
      "title": "Osmosis Jones",
      "budget": 75000000,
      "revenue": 13596911,
      "vote_average": 5.9,
      "popularity": 10.54544,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Legends of Oz: Dorothy's Return",
      "budget": 70000000,
      "revenue": 18662027,
      "vote_average": 5.9,
      "popularity": 6.682006,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Blackhat",
      "budget": 70000000,
      "revenue": 17752940,
      "vote_average": 5.1,
      "popularity": 46.832372,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Sky Captain and the World of Tomorrow",
      "budget": 70000000,
      "revenue": 57958696,
      "vote_average": 5.7,
      "popularity": 24.664776,
      "genre": "Mystery",
      "year": 2004.0
    },
    {
      "title": "Basic Instinct 2",
      "budget": 70000000,
      "revenue": 38629478,
      "vote_average": 4.6,
      "popularity": 13.483387,
      "genre": "Crime",
      "year": 2006.0
    },
    {
      "title": "Escape Plan",
      "budget": 50000000,
      "revenue": 122915111,
      "vote_average": 6.7,
      "popularity": 44.478043,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Legend of Hercules",
      "budget": 70000000,
      "revenue": 61279452,
      "vote_average": 4.4,
      "popularity": 25.020428,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "The Sum of All Fears",
      "budget": 68000000,
      "revenue": 193000000,
      "vote_average": 5.9,
      "popularity": 22.392544,
      "genre": "Thriller",
      "year": 2002.0
    },
    {
      "title": "The Twilight Saga: Eclipse",
      "budget": 68000000,
      "revenue": 698491347,
      "vote_average": 5.8,
      "popularity": 107.069763,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "The Score",
      "budget": 68000000,
      "revenue": 71069884,
      "vote_average": 6.7,
      "popularity": 22.572323,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Despicable Me",
      "budget": 69000000,
      "revenue": 543513985,
      "vote_average": 7.1,
      "popularity": 113.858273,
      "genre": "Animation",
      "year": 2010.0
    },
    {
      "title": "Money Train",
      "budget": 60000000,
      "revenue": 35431113,
      "vote_average": 5.4,
      "popularity": 10.004564,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Ted 2",
      "budget": 68000000,
      "revenue": 217022588,
      "vote_average": 6.2,
      "popularity": 68.734513,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Agora",
      "budget": 70000000,
      "revenue": 39041505,
      "vote_average": 6.9,
      "popularity": 18.888806,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Mystery Men",
      "budget": 68000000,
      "revenue": 29762011,
      "vote_average": 5.7,
      "popularity": 12.948627,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "Hall Pass",
      "budget": 36000000,
      "revenue": 83160734,
      "vote_average": 5.4,
      "popularity": 27.11589,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "The Insider",
      "budget": 90000000,
      "revenue": 60289912,
      "vote_average": 7.3,
      "popularity": 26.153669,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "The Finest Hours",
      "budget": 80000000,
      "revenue": 52099090,
      "vote_average": 6.3,
      "popularity": 28.223664,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Body of Lies",
      "budget": 70000000,
      "revenue": 113280098,
      "vote_average": 6.5,
      "popularity": 37.507136,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Dinner for Schmucks",
      "budget": 69000000,
      "revenue": 86387857,
      "vote_average": 5.5,
      "popularity": 11.023691,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Abraham Lincoln: Vampire Hunter",
      "budget": 69000000,
      "revenue": 112265139,
      "vote_average": 5.5,
      "popularity": 38.634767,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Entrapment",
      "budget": 66000000,
      "revenue": 212404396,
      "vote_average": 6.0,
      "popularity": 25.877794,
      "genre": "Romance",
      "year": 1999.0
    },
    {
      "title": "The X Files",
      "budget": 66000000,
      "revenue": 189198313,
      "vote_average": 6.6,
      "popularity": 18.59991,
      "genre": "Mystery",
      "year": 1998.0
    },
    {
      "title": "The Last Legion",
      "budget": 67000000,
      "revenue": 25303038,
      "vote_average": 5.0,
      "popularity": 12.282911,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Saving Private Ryan",
      "budget": 70000000,
      "revenue": 481840909,
      "vote_average": 7.9,
      "popularity": 76.041867,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Need for Speed",
      "budget": 66000000,
      "revenue": 203277636,
      "vote_average": 6.1,
      "popularity": 54.81489,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "What Women Want",
      "budget": 70000000,
      "revenue": 374111707,
      "vote_average": 6.1,
      "popularity": 31.39165,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Ice Age",
      "budget": 59000000,
      "revenue": 383257136,
      "vote_average": 7.1,
      "popularity": 99.561972,
      "genre": "Animation",
      "year": 2002.0
    },
    {
      "title": "Dreamcatcher",
      "budget": 68000000,
      "revenue": 75715436,
      "vote_average": 5.3,
      "popularity": 26.792794,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Lincoln",
      "budget": 65000000,
      "revenue": 275293450,
      "vote_average": 6.7,
      "popularity": 36.307296,
      "genre": "History",
      "year": 2012.0
    },
    {
      "title": "The Matrix",
      "budget": 63000000,
      "revenue": 463517383,
      "vote_average": 7.9,
      "popularity": 104.309993,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Apollo 13",
      "budget": 52000000,
      "revenue": 355237933,
      "vote_average": 7.3,
      "popularity": 68.140214,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "The Santa Clause 2",
      "budget": 65000000,
      "revenue": 172855065,
      "vote_average": 5.5,
      "popularity": 14.646884,
      "genre": "Fantasy",
      "year": 2002.0
    },
    {
      "title": "Les Mis\u00e9rables",
      "budget": 61000000,
      "revenue": 441809770,
      "vote_average": 7.1,
      "popularity": 48.356214,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "You've Got Mail",
      "budget": 65000000,
      "revenue": 250821495,
      "vote_average": 6.3,
      "popularity": 28.540267,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Step Brothers",
      "budget": 65000000,
      "revenue": 128107642,
      "vote_average": 6.5,
      "popularity": 22.977983,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "The Mask of Zorro",
      "budget": 95000000,
      "revenue": 250288523,
      "vote_average": 6.3,
      "popularity": 31.086791,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Due Date",
      "budget": 65000000,
      "revenue": 211780824,
      "vote_average": 6.2,
      "popularity": 43.865294,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Unbroken",
      "budget": 65000000,
      "revenue": 163442937,
      "vote_average": 7.3,
      "popularity": 43.055253,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Space Cowboys",
      "budget": 65000000,
      "revenue": 128884132,
      "vote_average": 6.3,
      "popularity": 15.772081,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Cliffhanger",
      "budget": 70000000,
      "revenue": 255000211,
      "vote_average": 6.1,
      "popularity": 26.19909,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Broken Arrow",
      "budget": 50000000,
      "revenue": 150270147,
      "vote_average": 5.7,
      "popularity": 22.769108,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "The Kid",
      "budget": 65000000,
      "revenue": 69700000,
      "vote_average": 6.0,
      "popularity": 18.281798,
      "genre": "Fantasy",
      "year": 2000.0
    },
    {
      "title": "World Trade Center",
      "budget": 63000000,
      "revenue": 162945894,
      "vote_average": 5.9,
      "popularity": 24.697533,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Dictator",
      "budget": 65000000,
      "revenue": 179379533,
      "vote_average": 5.9,
      "popularity": 31.349143,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Eyes Wide Shut",
      "budget": 65000000,
      "revenue": 162091208,
      "vote_average": 7.1,
      "popularity": 27.870312,
      "genre": "Mystery",
      "year": 1999.0
    },
    {
      "title": "Annie",
      "budget": 65000000,
      "revenue": 133821816,
      "vote_average": 6.0,
      "popularity": 33.439187,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Focus",
      "budget": 50100000,
      "revenue": 153962963,
      "vote_average": 6.7,
      "popularity": 59.634029,
      "genre": "Romance",
      "year": 2015.0
    },
    {
      "title": "This Means War",
      "budget": 65000000,
      "revenue": 156974557,
      "vote_average": 5.9,
      "popularity": 38.994297,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Blade: Trinity",
      "budget": 65000000,
      "revenue": 128905366,
      "vote_average": 5.7,
      "popularity": 49.660055,
      "genre": "Science Fiction",
      "year": 2004.0
    },
    {
      "title": "Red Dawn",
      "budget": 4200000,
      "revenue": 38376497,
      "vote_average": 6.4,
      "popularity": 11.743085,
      "genre": "Action",
      "year": 1984.0
    },
    {
      "title": "Resident Evil: Retribution",
      "budget": 65000000,
      "revenue": 240159255,
      "vote_average": 5.6,
      "popularity": 6.227675,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Death Race",
      "budget": 45000000,
      "revenue": 73762516,
      "vote_average": 6.0,
      "popularity": 42.57877,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Long Kiss Goodnight",
      "budget": 65000000,
      "revenue": 89456761,
      "vote_average": 6.5,
      "popularity": 15.858629,
      "genre": "Crime",
      "year": 1996.0
    },
    {
      "title": "Zathura: A Space Adventure",
      "budget": 65000000,
      "revenue": 64321501,
      "vote_average": 6.1,
      "popularity": 15.194239,
      "genre": "Family",
      "year": 2005.0
    },
    {
      "title": "Fight Club",
      "budget": 63000000,
      "revenue": 100853753,
      "vote_average": 8.3,
      "popularity": 146.757391,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "We Are Marshall",
      "budget": 65000000,
      "revenue": 43545364,
      "vote_average": 6.7,
      "popularity": 8.629665,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Hudson Hawk",
      "budget": 65000000,
      "revenue": 17218080,
      "vote_average": 5.4,
      "popularity": 16.803457,
      "genre": "Action",
      "year": 1991.0
    },
    {
      "title": "I, Frankenstein",
      "budget": 65000000,
      "revenue": 71154592,
      "vote_average": 5.0,
      "popularity": 31.324734,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "Oliver Twist",
      "budget": 50000000,
      "revenue": 42093706,
      "vote_average": 6.7,
      "popularity": 20.415572,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Elektra",
      "budget": 43000000,
      "revenue": 56681566,
      "vote_average": 4.8,
      "popularity": 28.613892,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Sin City: A Dame to Kill For",
      "budget": 65000000,
      "revenue": 39407616,
      "vote_average": 6.3,
      "popularity": 85.428395,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "Random Hearts",
      "budget": 64000000,
      "revenue": 74608570,
      "vote_average": 5.3,
      "popularity": 4.137237,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Everest",
      "budget": 55000000,
      "revenue": 203427584,
      "vote_average": 6.7,
      "popularity": 60.246978,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "Perfume: The Story of a Murderer",
      "budget": 50000000,
      "revenue": 132180323,
      "vote_average": 7.1,
      "popularity": 42.551902,
      "genre": "Crime",
      "year": 2006.0
    },
    {
      "title": "Austin Powers in Goldmember",
      "budget": 63000000,
      "revenue": 296655431,
      "vote_average": 5.9,
      "popularity": 40.137264,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Astro Boy",
      "budget": 65000000,
      "revenue": 44091067,
      "vote_average": 6.1,
      "popularity": 24.857079,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "Jurassic Park",
      "budget": 63000000,
      "revenue": 920100000,
      "vote_average": 7.6,
      "popularity": 40.413191,
      "genre": "Adventure",
      "year": 1993.0
    },
    {
      "title": "Wyatt Earp",
      "budget": 63000000,
      "revenue": 25052000,
      "vote_average": 6.5,
      "popularity": 13.859307,
      "genre": "Drama",
      "year": 1994.0
    },
    {
      "title": "Clear and Present Danger",
      "budget": 62000000,
      "revenue": 215887717,
      "vote_average": 6.4,
      "popularity": 18.832471,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "Dragon Blade",
      "budget": 65000000,
      "revenue": 121545703,
      "vote_average": 5.9,
      "popularity": 9.568884,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Little Man",
      "budget": 64000000,
      "revenue": 101595121,
      "vote_average": 5.3,
      "popularity": 12.421504,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "U-571",
      "budget": 62000000,
      "revenue": 127666415,
      "vote_average": 6.1,
      "popularity": 18.096884,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The American President",
      "budget": 62000000,
      "revenue": 107879496,
      "vote_average": 6.5,
      "popularity": 11.056763,
      "genre": "Comedy",
      "year": 1995.0
    },
    {
      "title": "The Love Guru",
      "budget": 62000000,
      "revenue": 41819064,
      "vote_average": 4.3,
      "popularity": 13.218008,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "3000 Miles to Graceland",
      "budget": 62000000,
      "revenue": 18720175,
      "vote_average": 5.8,
      "popularity": 11.262655,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The Hateful Eight",
      "budget": 44000000,
      "revenue": 155760117,
      "vote_average": 7.6,
      "popularity": 68.717016,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Hop",
      "budget": 63000000,
      "revenue": 183953723,
      "vote_average": 5.5,
      "popularity": 16.791058,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "300",
      "budget": 65000000,
      "revenue": 422610419,
      "vote_average": 7.0,
      "popularity": 65.197968,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Meet the Fockers",
      "budget": 80000000,
      "revenue": 516642939,
      "vote_average": 6.1,
      "popularity": 32.829538,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Marley & Me",
      "budget": 60000000,
      "revenue": 244082376,
      "vote_average": 6.9,
      "popularity": 30.951203,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "The Green Mile",
      "budget": 60000000,
      "revenue": 284600000,
      "vote_average": 8.2,
      "popularity": 103.698022,
      "genre": "Fantasy",
      "year": 1999.0
    },
    {
      "title": "Chicken Little",
      "budget": 150000000,
      "revenue": 314432665,
      "vote_average": 5.6,
      "popularity": 47.973995,
      "genre": "Animation",
      "year": 2005.0
    },
    {
      "title": "Gone Girl",
      "budget": 61000000,
      "revenue": 369330363,
      "vote_average": 7.9,
      "popularity": 143.041543,
      "genre": "Mystery",
      "year": 2014.0
    },
    {
      "title": "The Bourne Identity",
      "budget": 60000000,
      "revenue": 214034224,
      "vote_average": 7.3,
      "popularity": 86.476817,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "GoldenEye",
      "budget": 58000000,
      "revenue": 352194034,
      "vote_average": 6.6,
      "popularity": 59.824565,
      "genre": "Adventure",
      "year": 1995.0
    },
    {
      "title": "The General's Daughter",
      "budget": 60000000,
      "revenue": 149705852,
      "vote_average": 6.1,
      "popularity": 18.345613,
      "genre": "Crime",
      "year": 1999.0
    },
    {
      "title": "The Truman Show",
      "budget": 60000000,
      "revenue": 264118201,
      "vote_average": 7.8,
      "popularity": 56.488027,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "The Prince of Egypt",
      "budget": 70000000,
      "revenue": 218613188,
      "vote_average": 6.8,
      "popularity": 29.464852,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "Daddy Day Care",
      "budget": 60000000,
      "revenue": 164433867,
      "vote_average": 5.6,
      "popularity": 18.106021,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "2 Guns",
      "budget": 61000000,
      "revenue": 131940411,
      "vote_average": 6.6,
      "popularity": 42.881415,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Cats & Dogs",
      "budget": 60000000,
      "revenue": 93375151,
      "vote_average": 5.0,
      "popularity": 18.735024,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The Italian Job",
      "budget": 60000000,
      "revenue": 176070171,
      "vote_average": 6.6,
      "popularity": 62.766854,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Two Weeks Notice",
      "budget": 60000000,
      "revenue": 93354918,
      "vote_average": 5.9,
      "popularity": 24.153567,
      "genre": "Romance",
      "year": 2002.0
    },
    {
      "title": "Antz",
      "budget": 60000000,
      "revenue": 171757863,
      "vote_average": 6.0,
      "popularity": 41.515702,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "Couples Retreat",
      "budget": 70000000,
      "revenue": 171844840,
      "vote_average": 5.3,
      "popularity": 26.676487,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Days of Thunder",
      "budget": 60000000,
      "revenue": 157920733,
      "vote_average": 5.9,
      "popularity": 16.278022,
      "genre": "Adventure",
      "year": 1990.0
    },
    {
      "title": "Cheaper by the Dozen 2",
      "budget": 60000000,
      "revenue": 129181830,
      "vote_average": 5.7,
      "popularity": 18.831023,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Maze Runner: The Scorch Trials",
      "budget": 61000000,
      "revenue": 311256926,
      "vote_average": 6.4,
      "popularity": 113.161483,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Eat Pray Love",
      "budget": 60000000,
      "revenue": 204594016,
      "vote_average": 5.8,
      "popularity": 28.800112,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "RED",
      "budget": 58000000,
      "revenue": 71664962,
      "vote_average": 6.6,
      "popularity": 41.430245,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Any Given Sunday",
      "budget": 55000000,
      "revenue": 100230832,
      "vote_average": 6.8,
      "popularity": 23.127561,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "The Horse Whisperer",
      "budget": 60000000,
      "revenue": 186883563,
      "vote_average": 6.7,
      "popularity": 12.867352,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Collateral",
      "budget": 65000000,
      "revenue": 217764291,
      "vote_average": 7.0,
      "popularity": 44.815022,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "The Scorpion King",
      "budget": 60000000,
      "revenue": 165333180,
      "vote_average": 5.3,
      "popularity": 37.537093,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Ladder 49",
      "budget": 60000000,
      "revenue": 74541707,
      "vote_average": 6.2,
      "popularity": 10.99991,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Jack Reacher",
      "budget": 60000000,
      "revenue": 218340595,
      "vote_average": 6.3,
      "popularity": 56.868399,
      "genre": "Crime",
      "year": 2012.0
    },
    {
      "title": "Deep Blue Sea",
      "budget": 60000000,
      "revenue": 73648228,
      "vote_average": 5.6,
      "popularity": 22.991269,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Contagion",
      "budget": 60000000,
      "revenue": 137551594,
      "vote_average": 6.2,
      "popularity": 38.820858,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Coraline",
      "budget": 60000000,
      "revenue": 124596398,
      "vote_average": 7.3,
      "popularity": 51.146047,
      "genre": "Animation",
      "year": 2009.0
    },
    {
      "title": "The Happening",
      "budget": 60000000,
      "revenue": 163403799,
      "vote_average": 4.9,
      "popularity": 20.501582,
      "genre": "Thriller",
      "year": 2008.0
    },
    {
      "title": "Man on Fire",
      "budget": 70000000,
      "revenue": 130293714,
      "vote_average": 7.3,
      "popularity": 45.299089,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "The Shaggy Dog",
      "budget": 50000000,
      "revenue": 61112916,
      "vote_average": 4.5,
      "popularity": 4.280619,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Starsky & Hutch",
      "budget": 60000000,
      "revenue": 170268750,
      "vote_average": 5.6,
      "popularity": 28.848842,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Jingle All the Way",
      "budget": 60000000,
      "revenue": 129832389,
      "vote_average": 5.5,
      "popularity": 22.501041,
      "genre": "Family",
      "year": 1996.0
    },
    {
      "title": "Hellboy",
      "budget": 66000000,
      "revenue": 99318987,
      "vote_average": 6.5,
      "popularity": 47.479755,
      "genre": "Fantasy",
      "year": 2004.0
    },
    {
      "title": "A Civil Action",
      "budget": 70000000,
      "revenue": 56702901,
      "vote_average": 6.1,
      "popularity": 10.147321,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "ParaNorman",
      "budget": 60000000,
      "revenue": 107139399,
      "vote_average": 6.7,
      "popularity": 39.539045,
      "genre": "Family",
      "year": 2012.0
    },
    {
      "title": "The Jackal",
      "budget": 60000000,
      "revenue": 159330280,
      "vote_average": 6.1,
      "popularity": 19.747459,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Paycheck",
      "budget": 60000000,
      "revenue": 96269812,
      "vote_average": 5.9,
      "popularity": 29.018826,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "The Tale of Despereaux",
      "budget": 60000000,
      "revenue": 50877145,
      "vote_average": 5.8,
      "popularity": 16.493576,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Under Siege 2: Dark Territory",
      "budget": 60000000,
      "revenue": 104324083,
      "vote_average": 5.6,
      "popularity": 13.080725,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Jack Ryan: Shadow Recruit",
      "budget": 60000000,
      "revenue": 50549107,
      "vote_average": 5.9,
      "popularity": 42.538258,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Joy",
      "budget": 60000000,
      "revenue": 101134059,
      "vote_average": 6.4,
      "popularity": 29.876507,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "London Has Fallen",
      "budget": 60000000,
      "revenue": 205754447,
      "vote_average": 5.8,
      "popularity": 61.849521,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Alien: Resurrection",
      "budget": 70000000,
      "revenue": 162000000,
      "vote_average": 5.9,
      "popularity": 37.44963,
      "genre": "Science Fiction",
      "year": 1997.0
    },
    {
      "title": "Shooter",
      "budget": 61000000,
      "revenue": 95696996,
      "vote_average": 6.9,
      "popularity": 37.378081,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "The Boxtrolls",
      "budget": 60000000,
      "revenue": 108255770,
      "vote_average": 6.6,
      "popularity": 30.656345,
      "genre": "Animation",
      "year": 2014.0
    },
    {
      "title": "Practical Magic",
      "budget": 75000000,
      "revenue": 46683377,
      "vote_average": 6.3,
      "popularity": 15.142701,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "The Lego Movie",
      "budget": 60000000,
      "revenue": 469160692,
      "vote_average": 7.5,
      "popularity": 59.547928,
      "genre": "Adventure",
      "year": 2014.0
    },
    {
      "title": "Reign of Fire",
      "budget": 60000000,
      "revenue": 43061982,
      "vote_average": 6.0,
      "popularity": 27.615108,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Gangster Squad",
      "budget": 60000000,
      "revenue": 105200903,
      "vote_average": 6.2,
      "popularity": 29.041198,
      "genre": "Crime",
      "year": 2013.0
    },
    {
      "title": "Year One",
      "budget": 60000000,
      "revenue": 62357900,
      "vote_average": 4.6,
      "popularity": 25.293538,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Invictus",
      "budget": 60000000,
      "revenue": 122233971,
      "vote_average": 7.0,
      "popularity": 23.85119,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "State of Play",
      "budget": 60000000,
      "revenue": 87784194,
      "vote_average": 6.7,
      "popularity": 21.685719,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Duplicity",
      "budget": 78146652,
      "revenue": 60000000,
      "vote_average": 5.7,
      "popularity": 13.630049,
      "genre": "Romance",
      "year": 2009.0
    },
    {
      "title": "My Favorite Martian",
      "budget": 65000000,
      "revenue": 36850101,
      "vote_average": 5.1,
      "popularity": 6.80692,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Sentinel",
      "budget": 60000000,
      "revenue": 77920346,
      "vote_average": 5.8,
      "popularity": 15.352807,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Planet 51",
      "budget": 70000000,
      "revenue": 104945765,
      "vote_average": 5.6,
      "popularity": 23.661071,
      "genre": "Science Fiction",
      "year": 2009.0
    },
    {
      "title": "Star Trek: Nemesis",
      "budget": 60000000,
      "revenue": 67312826,
      "vote_average": 6.1,
      "popularity": 21.605533,
      "genre": "Science Fiction",
      "year": 2002.0
    },
    {
      "title": "Intolerable Cruelty",
      "budget": 60000000,
      "revenue": 119940815,
      "vote_average": 5.8,
      "popularity": 22.620125,
      "genre": "Crime",
      "year": 2003.0
    },
    {
      "title": "Edge of Darkness",
      "budget": 80000000,
      "revenue": 74901339,
      "vote_average": 6.2,
      "popularity": 24.657931,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "The Relic",
      "budget": 60000000,
      "revenue": 33956608,
      "vote_average": 5.8,
      "popularity": 12.621769,
      "genre": "Horror",
      "year": 1997.0
    },
    {
      "title": "Analyze That",
      "budget": 60000000,
      "revenue": 55003135,
      "vote_average": 5.7,
      "popularity": 21.08952,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Righteous Kill",
      "budget": 60000000,
      "revenue": 73174566,
      "vote_average": 5.9,
      "popularity": 18.380176,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Soloist",
      "budget": 60000000,
      "revenue": 31720158,
      "vote_average": 6.6,
      "popularity": 17.299333,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "The Legend of Bagger Vance",
      "budget": 80000000,
      "revenue": 39459427,
      "vote_average": 6.3,
      "popularity": 16.848899,
      "genre": "Fantasy",
      "year": 2000.0
    },
    {
      "title": "Almost Famous",
      "budget": 60000000,
      "revenue": 47383689,
      "vote_average": 7.4,
      "popularity": 21.547446,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "xXx: State of the Union",
      "budget": 60000000,
      "revenue": 71073932,
      "vote_average": 4.7,
      "popularity": 36.689223,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Priest",
      "budget": 60000000,
      "revenue": 78309131,
      "vote_average": 5.4,
      "popularity": 28.350927,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Sinbad: Legend of the Seven Seas",
      "budget": 60000000,
      "revenue": 26288320,
      "vote_average": 6.6,
      "popularity": 18.815442,
      "genre": "Family",
      "year": 2003.0
    },
    {
      "title": "Event Horizon",
      "budget": 60000000,
      "revenue": 26673242,
      "vote_average": 6.5,
      "popularity": 29.787135,
      "genre": "Horror",
      "year": 1997.0
    },
    {
      "title": "Dragonfly",
      "budget": 60000000,
      "revenue": 52322400,
      "vote_average": 6.1,
      "popularity": 8.927137,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Black Dahlia",
      "budget": 50000000,
      "revenue": 49111202,
      "vote_average": 5.7,
      "popularity": 15.213484,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Flyboys",
      "budget": 60000000,
      "revenue": 17800000,
      "vote_average": 6.3,
      "popularity": 13.155999,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Last Castle",
      "budget": 72000000,
      "revenue": 27642707,
      "vote_average": 7.0,
      "popularity": 15.433244,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Supernova",
      "budget": 90000000,
      "revenue": 14828081,
      "vote_average": 4.9,
      "popularity": 5.762037,
      "genre": "Horror",
      "year": 2000.0
    },
    {
      "title": "Winter's Tale",
      "budget": 60000000,
      "revenue": 30800231,
      "vote_average": 6.0,
      "popularity": 22.736038,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Mortal Instruments: City of Bones",
      "budget": 60000000,
      "revenue": 90565421,
      "vote_average": 6.2,
      "popularity": 45.514031,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Meet Dave",
      "budget": 60000000,
      "revenue": 50650079,
      "vote_average": 5.0,
      "popularity": 18.676291,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Dark Water",
      "budget": 30000000,
      "revenue": 25473093,
      "vote_average": 5.3,
      "popularity": 14.376463,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Inkheart",
      "budget": 60000000,
      "revenue": 57490374,
      "vote_average": 6.0,
      "popularity": 27.018886,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "The Spirit",
      "budget": 60000000,
      "revenue": 39031337,
      "vote_average": 4.7,
      "popularity": 14.84856,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Mortdecai",
      "budget": 60000000,
      "revenue": 30418560,
      "vote_average": 5.4,
      "popularity": 52.417529,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "The Monkey King 2",
      "budget": 68490000,
      "revenue": 193677158,
      "vote_average": 6.0,
      "popularity": 4.72629,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "The Great Raid",
      "budget": 80000000,
      "revenue": 10166502,
      "vote_average": 6.8,
      "popularity": 8.923215,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Deadpool",
      "budget": 58000000,
      "revenue": 783112979,
      "vote_average": 7.4,
      "popularity": 514.569956,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "American Sniper",
      "budget": 58800000,
      "revenue": 542307423,
      "vote_average": 7.4,
      "popularity": 87.53437,
      "genre": "War",
      "year": 2014.0
    },
    {
      "title": "Goosebumps",
      "budget": 58000000,
      "revenue": 158162788,
      "vote_average": 6.2,
      "popularity": 45.351617,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "Just Like Heaven",
      "budget": 58000000,
      "revenue": 102854431,
      "vote_average": 6.5,
      "popularity": 13.43573,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "The Flintstones in Viva Rock Vegas",
      "budget": 83000000,
      "revenue": 59468275,
      "vote_average": 4.4,
      "popularity": 6.248309,
      "genre": "Science Fiction",
      "year": 2000.0
    },
    {
      "title": "Rambo III",
      "budget": 63000000,
      "revenue": 189015611,
      "vote_average": 5.7,
      "popularity": 31.294717,
      "genre": "Action",
      "year": 1988.0
    },
    {
      "title": "Leatherheads",
      "budget": 58000000,
      "revenue": 41299492,
      "vote_average": 5.7,
      "popularity": 7.739276,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Did You Hear About the Morgans?",
      "budget": 58000000,
      "revenue": 85280250,
      "vote_average": 5.1,
      "popularity": 14.403696,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Internship",
      "budget": 58000000,
      "revenue": 44000000,
      "vote_average": 6.1,
      "popularity": 1.551497,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Resident Evil: Afterlife",
      "budget": 60000000,
      "revenue": 300228084,
      "vote_average": 5.8,
      "popularity": 2.143764,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Red Tails",
      "budget": 58000000,
      "revenue": 50365377,
      "vote_average": 5.9,
      "popularity": 12.29603,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "The Devil's Advocate",
      "budget": 57000000,
      "revenue": 152944660,
      "vote_average": 7.2,
      "popularity": 33.8473,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "That's My Boy",
      "budget": 70000000,
      "revenue": 58058367,
      "vote_average": 5.5,
      "popularity": 21.723897,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "DragonHeart",
      "budget": 57000000,
      "revenue": 115267375,
      "vote_average": 6.4,
      "popularity": 31.791979,
      "genre": "Fantasy",
      "year": 1996.0
    },
    {
      "title": "After the Sunset",
      "budget": 60000000,
      "revenue": 61347797,
      "vote_average": 6.0,
      "popularity": 14.113066,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Ghost Rider: Spirit of Vengeance",
      "budget": 57000000,
      "revenue": 149217355,
      "vote_average": 4.7,
      "popularity": 48.622278,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Captain Corelli's Mandolin",
      "budget": 57000000,
      "revenue": 62112895,
      "vote_average": 5.5,
      "popularity": 9.061866,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "The Pacifier",
      "budget": 56000000,
      "revenue": 113006880,
      "vote_average": 5.8,
      "popularity": 35.4763,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Walking Tall",
      "budget": 56000000,
      "revenue": 57223890,
      "vote_average": 6.0,
      "popularity": 23.438398,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Forrest Gump",
      "budget": 55000000,
      "revenue": 677945399,
      "vote_average": 8.2,
      "popularity": 138.133331,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "Alvin and the Chipmunks",
      "budget": 60000000,
      "revenue": 361366633,
      "vote_average": 5.5,
      "popularity": 47.336034,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Meet the Parents",
      "budget": 55000000,
      "revenue": 330444045,
      "vote_average": 6.6,
      "popularity": 29.97224,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Pocahontas",
      "budget": 55000000,
      "revenue": 346079773,
      "vote_average": 6.7,
      "popularity": 47.845589,
      "genre": "Adventure",
      "year": 1995.0
    },
    {
      "title": "Superman",
      "budget": 55000000,
      "revenue": 300218018,
      "vote_average": 6.9,
      "popularity": 48.507081,
      "genre": "Action",
      "year": 1978.0
    },
    {
      "title": "The Nutty Professor",
      "budget": 54000000,
      "revenue": 128769345,
      "vote_average": 5.4,
      "popularity": 20.28119,
      "genre": "Fantasy",
      "year": 1996.0
    },
    {
      "title": "Hitch",
      "budget": 70000000,
      "revenue": 368100420,
      "vote_average": 6.4,
      "popularity": 34.576913,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "American Wedding",
      "budget": 55000000,
      "revenue": 231449203,
      "vote_average": 6.0,
      "popularity": 36.194802,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Captain Phillips",
      "budget": 55000000,
      "revenue": 95000000,
      "vote_average": 7.6,
      "popularity": 52.786917,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Date Night",
      "budget": 55000000,
      "revenue": 152263880,
      "vote_average": 5.9,
      "popularity": 38.06168,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Casper",
      "budget": 50000000,
      "revenue": 287928194,
      "vote_average": 6.0,
      "popularity": 19.830132,
      "genre": "Fantasy",
      "year": 1995.0
    },
    {
      "title": "The Equalizer",
      "budget": 55000000,
      "revenue": 192330738,
      "vote_average": 7.1,
      "popularity": 79.922059,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Maid in Manhattan",
      "budget": 55000000,
      "revenue": 154906693,
      "vote_average": 5.6,
      "popularity": 19.738215,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Crimson Tide",
      "budget": 53000000,
      "revenue": 157387195,
      "vote_average": 7.0,
      "popularity": 20.334629,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "The Pursuit of Happyness",
      "budget": 55000000,
      "revenue": 307077295,
      "vote_average": 7.7,
      "popularity": 80.581367,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Flightplan",
      "budget": 55000000,
      "revenue": 223387299,
      "vote_average": 6.1,
      "popularity": 32.05145,
      "genre": "Thriller",
      "year": 2005.0
    },
    {
      "title": "Disclosure",
      "budget": 55000000,
      "revenue": 214015089,
      "vote_average": 5.9,
      "popularity": 15.064058,
      "genre": "Drama",
      "year": 1994.0
    },
    {
      "title": "City of Angels",
      "budget": 55000000,
      "revenue": 198685114,
      "vote_average": 6.4,
      "popularity": 21.272734,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Kill Bill: Vol. 1",
      "budget": 30000000,
      "revenue": 180949000,
      "vote_average": 7.7,
      "popularity": 79.754966,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Kill Bill: Vol. 2",
      "budget": 30000000,
      "revenue": 152159461,
      "vote_average": 7.6,
      "popularity": 50.622607,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Tango & Cash",
      "budget": 55000000,
      "revenue": 63408614,
      "vote_average": 6.1,
      "popularity": 22.787667,
      "genre": "Action",
      "year": 1989.0
    },
    {
      "title": "Death Becomes Her",
      "budget": 55000000,
      "revenue": 149022650,
      "vote_average": 6.3,
      "popularity": 29.498304,
      "genre": "Fantasy",
      "year": 1992.0
    },
    {
      "title": "Shanghai Noon",
      "budget": 55000000,
      "revenue": 56932305,
      "vote_average": 6.2,
      "popularity": 25.400935,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "Executive Decision",
      "budget": 55000000,
      "revenue": 121969216,
      "vote_average": 5.8,
      "popularity": 17.231675,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Mr. Popper's Penguins",
      "budget": 55000000,
      "revenue": 187361754,
      "vote_average": 5.7,
      "popularity": 32.835777,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "The Forbidden Kingdom",
      "budget": 55000000,
      "revenue": 127906624,
      "vote_average": 6.3,
      "popularity": 17.097041,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Free Birds",
      "budget": 55000000,
      "revenue": 110000000,
      "vote_average": 5.7,
      "popularity": 14.414937,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Alien\u00b3",
      "budget": 50000000,
      "revenue": 159773545,
      "vote_average": 6.2,
      "popularity": 45.856409,
      "genre": "Science Fiction",
      "year": 1992.0
    },
    {
      "title": "Evita",
      "budget": 55000000,
      "revenue": 141047179,
      "vote_average": 5.9,
      "popularity": 7.027139,
      "genre": "History",
      "year": 1996.0
    },
    {
      "title": "Ronin",
      "budget": 55000000,
      "revenue": 41610884,
      "vote_average": 6.7,
      "popularity": 32.657488,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "The Ghost and the Darkness",
      "budget": 50000000,
      "revenue": 75000000,
      "vote_average": 6.4,
      "popularity": 12.46525,
      "genre": "Adventure",
      "year": 1996.0
    },
    {
      "title": "Paddington",
      "budget": 55000000,
      "revenue": 259207227,
      "vote_average": 7.0,
      "popularity": 39.882276,
      "genre": "Family",
      "year": 2014.0
    },
    {
      "title": "The Watch",
      "budget": 68000000,
      "revenue": 68267862,
      "vote_average": 5.3,
      "popularity": 39.395881,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "The Hunted",
      "budget": 55000000,
      "revenue": 34234008,
      "vote_average": 6.0,
      "popularity": 8.634954,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Stuck on You",
      "budget": 55000000,
      "revenue": 33828318,
      "vote_average": 5.1,
      "popularity": 8.802525,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "The Pirates! In an Adventure with Scientists!",
      "budget": 60000000,
      "revenue": 118338361,
      "vote_average": 6.4,
      "popularity": 23.700759,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Changeling",
      "budget": 55000000,
      "revenue": 113020255,
      "vote_average": 7.3,
      "popularity": 27.50916,
      "genre": "Crime",
      "year": 2008.0
    },
    {
      "title": "Chain Reaction",
      "budget": 50000000,
      "revenue": 60209334,
      "vote_average": 5.3,
      "popularity": 20.58862,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "The Fan",
      "budget": 55000000,
      "revenue": 18626419,
      "vote_average": 5.7,
      "popularity": 4.366488,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "The Phantom of the Opera",
      "budget": 70000000,
      "revenue": 154648887,
      "vote_average": 7.0,
      "popularity": 18.927463,
      "genre": "Thriller",
      "year": 2004.0
    },
    {
      "title": "Elizabeth: The Golden Age",
      "budget": 55000000,
      "revenue": 74237563,
      "vote_average": 6.6,
      "popularity": 15.274137,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "\u00c6on Flux",
      "budget": 62000000,
      "revenue": 52304001,
      "vote_average": 5.4,
      "popularity": 29.954302,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Gods and Generals",
      "budget": 56000000,
      "revenue": 12923936,
      "vote_average": 6.1,
      "popularity": 4.362535,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Turbulence",
      "budget": 55000000,
      "revenue": 11466088,
      "vote_average": 5.2,
      "popularity": 4.700024,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Muppets Most Wanted",
      "budget": 50000000,
      "revenue": 80383290,
      "vote_average": 6.2,
      "popularity": 14.808304,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Thunderbirds",
      "budget": 57000000,
      "revenue": 28283637,
      "vote_average": 4.2,
      "popularity": 9.27875,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Burlesque",
      "budget": 55000000,
      "revenue": 89519773,
      "vote_average": 6.9,
      "popularity": 22.863516,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Lolita",
      "budget": 2000000,
      "revenue": 9250000,
      "vote_average": 7.3,
      "popularity": 23.962109,
      "genre": "Drama",
      "year": 1962.0
    },
    {
      "title": "D-Tox",
      "budget": 55000000,
      "revenue": 6416302,
      "vote_average": 5.3,
      "popularity": 12.669778,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Blade II",
      "budget": 54000000,
      "revenue": 155010032,
      "vote_average": 6.2,
      "popularity": 67.169587,
      "genre": "Fantasy",
      "year": 2002.0
    },
    {
      "title": "Seven Pounds",
      "budget": 55000000,
      "revenue": 168167691,
      "vote_average": 7.5,
      "popularity": 41.472404,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Bullet to the Head",
      "budget": 55000000,
      "revenue": 9489829,
      "vote_average": 5.2,
      "popularity": 22.503935,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Godfather: Part III",
      "budget": 54000000,
      "revenue": 136766062,
      "vote_average": 7.1,
      "popularity": 59.194915,
      "genre": "Crime",
      "year": 1990.0
    },
    {
      "title": "Elizabethtown",
      "budget": 57000000,
      "revenue": 52034889,
      "vote_average": 6.1,
      "popularity": 22.894898,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "You, Me and Dupree",
      "budget": 54000000,
      "revenue": 130431368,
      "vote_average": 5.4,
      "popularity": 18.600367,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Superman II",
      "budget": 54000000,
      "revenue": 190458706,
      "vote_average": 6.5,
      "popularity": 30.515175,
      "genre": "Action",
      "year": 1980.0
    },
    {
      "title": "Gigli",
      "budget": 54000000,
      "revenue": 7266209,
      "vote_average": 3.5,
      "popularity": 9.053456,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "All the King's Men",
      "budget": 55000000,
      "revenue": 9450897,
      "vote_average": 5.7,
      "popularity": 7.768223,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Shaft",
      "budget": 46000000,
      "revenue": 107196498,
      "vote_average": 5.5,
      "popularity": 19.643365,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Anastasia",
      "budget": 53000000,
      "revenue": 139804348,
      "vote_average": 7.4,
      "popularity": 45.565918,
      "genre": "Animation",
      "year": 1997.0
    },
    {
      "title": "Moulin Rouge!",
      "budget": 52500000,
      "revenue": 179213434,
      "vote_average": 7.4,
      "popularity": 57.374341,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Domestic Disturbance",
      "budget": 75000000,
      "revenue": 54249294,
      "vote_average": 5.4,
      "popularity": 8.41856,
      "genre": "Mystery",
      "year": 2001.0
    },
    {
      "title": "Black Mass",
      "budget": 53000000,
      "revenue": 98837872,
      "vote_average": 6.3,
      "popularity": 46.049902,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Flags of Our Fathers",
      "budget": 90000000,
      "revenue": 65900249,
      "vote_average": 6.7,
      "popularity": 23.9366,
      "genre": "War",
      "year": 2006.0
    },
    {
      "title": "Law Abiding Citizen",
      "budget": 53000000,
      "revenue": 126690726,
      "vote_average": 7.2,
      "popularity": 49.593978,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Grindhouse",
      "budget": 67000000,
      "revenue": 25037897,
      "vote_average": 6.8,
      "popularity": 16.637642,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "Catch Me If You Can",
      "budget": 52000000,
      "revenue": 352114312,
      "vote_average": 7.7,
      "popularity": 73.944049,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Zero Dark Thirty",
      "budget": 40000000,
      "revenue": 132820716,
      "vote_average": 6.7,
      "popularity": 38.306954,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "The Break-Up",
      "budget": 52000000,
      "revenue": 204999686,
      "vote_average": 5.6,
      "popularity": 26.251217,
      "genre": "Romance",
      "year": 2006.0
    },
    {
      "title": "Mamma Mia!",
      "budget": 52000000,
      "revenue": 609841637,
      "vote_average": 6.4,
      "popularity": 30.780599,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Valentine's Day",
      "budget": 52000000,
      "revenue": 216485654,
      "vote_average": 5.7,
      "popularity": 25.41929,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Dukes of Hazzard",
      "budget": 50000000,
      "revenue": 110803676,
      "vote_average": 5.1,
      "popularity": 15.98212,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "The Thin Red Line",
      "budget": 52000000,
      "revenue": 98126565,
      "vote_average": 7.2,
      "popularity": 40.072583,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "The Change-Up",
      "budget": 52000000,
      "revenue": 75450437,
      "vote_average": 5.9,
      "popularity": 32.015477,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Man on the Moon",
      "budget": 82000000,
      "revenue": 47434430,
      "vote_average": 6.9,
      "popularity": 24.444186,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Casino",
      "budget": 52000000,
      "revenue": 116112375,
      "vote_average": 7.8,
      "popularity": 40.06688,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "From Paris with Love",
      "budget": 52000000,
      "revenue": 52826594,
      "vote_average": 6.1,
      "popularity": 27.916284,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Me, Myself & Irene",
      "budget": 51000000,
      "revenue": 149270999,
      "vote_average": 6.1,
      "popularity": 39.001682,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Barnyard",
      "budget": 51000000,
      "revenue": 72779000,
      "vote_average": 5.3,
      "popularity": 10.430832,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "The Twilight Saga: New Moon",
      "budget": 50000000,
      "revenue": 709827462,
      "vote_average": 5.6,
      "popularity": 94.815867,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Shrek",
      "budget": 60000000,
      "revenue": 484409218,
      "vote_average": 7.3,
      "popularity": 67.298732,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "The Adjustment Bureau",
      "budget": 50200000,
      "revenue": 127869379,
      "vote_average": 6.5,
      "popularity": 26.60772,
      "genre": "Science Fiction",
      "year": 2011.0
    },
    {
      "title": "Robin Hood: Prince of Thieves",
      "budget": 48000000,
      "revenue": 390493908,
      "vote_average": 6.6,
      "popularity": 28.803729,
      "genre": "Adventure",
      "year": 1991.0
    },
    {
      "title": "Jerry Maguire",
      "budget": 50000000,
      "revenue": 273552592,
      "vote_average": 6.7,
      "popularity": 27.039636,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Ted",
      "budget": 50000000,
      "revenue": 549368315,
      "vote_average": 6.3,
      "popularity": 68.87691,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "As Good as It Gets",
      "budget": 50000000,
      "revenue": 314178011,
      "vote_average": 7.2,
      "popularity": 37.885022,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Patch Adams",
      "budget": 50000000,
      "revenue": 202292902,
      "vote_average": 7.0,
      "popularity": 35.537397,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Anchorman 2: The Legend Continues",
      "budget": 50000000,
      "revenue": 173649015,
      "vote_average": 6.0,
      "popularity": 38.125008,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Mr. Deeds",
      "budget": 50000000,
      "revenue": 171269535,
      "vote_average": 5.6,
      "popularity": 18.121404,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Super 8",
      "budget": 50000000,
      "revenue": 260095987,
      "vote_average": 6.6,
      "popularity": 37.069253,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "Erin Brockovich",
      "budget": 52000000,
      "revenue": 256271286,
      "vote_average": 7.1,
      "popularity": 30.347332,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "How to Lose a Guy in 10 Days",
      "budget": 50000000,
      "revenue": 177371441,
      "vote_average": 6.3,
      "popularity": 23.854701,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "22 Jump Street",
      "budget": 50000000,
      "revenue": 188441614,
      "vote_average": 7.0,
      "popularity": 52.380982,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "Interview with the Vampire",
      "budget": 60000000,
      "revenue": 223664608,
      "vote_average": 7.2,
      "popularity": 50.163785,
      "genre": "Horror",
      "year": 1994.0
    },
    {
      "title": "Yes Man",
      "budget": 70000000,
      "revenue": 225990978,
      "vote_average": 6.4,
      "popularity": 43.849351,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Central Intelligence",
      "budget": 50000000,
      "revenue": 216972543,
      "vote_average": 6.2,
      "popularity": 45.318703,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Daddy's Home",
      "budget": 50000000,
      "revenue": 242786137,
      "vote_average": 5.8,
      "popularity": 38.616744,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Into the Woods",
      "budget": 50000000,
      "revenue": 212902372,
      "vote_average": 5.6,
      "popularity": 65.90161,
      "genre": "Fantasy",
      "year": 2014.0
    },
    {
      "title": "Inside Man",
      "budget": 45000000,
      "revenue": 184376254,
      "vote_average": 7.3,
      "popularity": 45.220386,
      "genre": "Crime",
      "year": 2006.0
    },
    {
      "title": "Payback",
      "budget": 90000000,
      "revenue": 161626121,
      "vote_average": 6.7,
      "popularity": 17.457947,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Congo",
      "budget": 50000000,
      "revenue": 152022101,
      "vote_average": 5.0,
      "popularity": 10.755847,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "We Bought a Zoo",
      "budget": 50000000,
      "revenue": 120081841,
      "vote_average": 6.5,
      "popularity": 38.629763,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Knowing",
      "budget": 50000000,
      "revenue": 155446362,
      "vote_average": 5.9,
      "popularity": 32.693093,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Failure to Launch",
      "budget": 50000000,
      "revenue": 88715192,
      "vote_average": 5.5,
      "popularity": 18.806031,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "The Ring Two",
      "budget": 50000000,
      "revenue": 161451538,
      "vote_average": 5.4,
      "popularity": 32.233713,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Crazy, Stupid, Love.",
      "budget": 50000000,
      "revenue": 142851197,
      "vote_average": 7.0,
      "popularity": 37.990705,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Garfield",
      "budget": 50000000,
      "revenue": 200804534,
      "vote_average": 5.2,
      "popularity": 17.667826,
      "genre": "Animation",
      "year": 2004.0
    },
    {
      "title": "Moneyball",
      "budget": 50000000,
      "revenue": 110206216,
      "vote_average": 7.0,
      "popularity": 46.180421,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Outbreak",
      "budget": 50000000,
      "revenue": 189859560,
      "vote_average": 6.3,
      "popularity": 30.397496,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Non-Stop",
      "budget": 50000000,
      "revenue": 222809600,
      "vote_average": 6.8,
      "popularity": 83.295796,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Race to Witch Mountain",
      "budget": 50000000,
      "revenue": 106303988,
      "vote_average": 5.5,
      "popularity": 23.935053,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "V for Vendetta",
      "budget": 54000000,
      "revenue": 132511035,
      "vote_average": 7.7,
      "popularity": 84.630969,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Shanghai Knights",
      "budget": 50000000,
      "revenue": 88323487,
      "vote_average": 6.0,
      "popularity": 16.251204,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Curious George",
      "budget": 50000000,
      "revenue": 69834815,
      "vote_average": 6.2,
      "popularity": 9.894346,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Herbie Fully Loaded",
      "budget": 50000000,
      "revenue": 66002004,
      "vote_average": 5.1,
      "popularity": 12.050755,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Don't Say a Word",
      "budget": 50000000,
      "revenue": 100020092,
      "vote_average": 6.0,
      "popularity": 11.596207,
      "genre": "Thriller",
      "year": 2001.0
    },
    {
      "title": "Hansel & Gretel: Witch Hunters",
      "budget": 50000000,
      "revenue": 224803475,
      "vote_average": 5.7,
      "popularity": 53.02787,
      "genre": "Fantasy",
      "year": 2013.0
    },
    {
      "title": "Unfaithful",
      "budget": 50000000,
      "revenue": 119137784,
      "vote_average": 6.3,
      "popularity": 14.382253,
      "genre": "Thriller",
      "year": 2002.0
    },
    {
      "title": "I Am Number Four",
      "budget": 50000000,
      "revenue": 144492830,
      "vote_average": 5.9,
      "popularity": 43.450266,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Syriana",
      "budget": 50000000,
      "revenue": 94000000,
      "vote_average": 6.3,
      "popularity": 16.871194,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "13 Hours: The Secret Soldiers of Benghazi",
      "budget": 50000000,
      "revenue": 69411370,
      "vote_average": 7.0,
      "popularity": 42.526529,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "The Book of Life",
      "budget": 50000000,
      "revenue": 97437106,
      "vote_average": 7.3,
      "popularity": 34.890999,
      "genre": "Romance",
      "year": 2014.0
    },
    {
      "title": "Firewall",
      "budget": 45000000,
      "revenue": 82800000,
      "vote_average": 5.6,
      "popularity": 18.186026,
      "genre": "Thriller",
      "year": 2006.0
    },
    {
      "title": "Absolute Power",
      "budget": 50000000,
      "revenue": 50068310,
      "vote_average": 6.4,
      "popularity": 13.576765,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "G.I. Jane",
      "budget": 50000000,
      "revenue": 48169156,
      "vote_average": 6.0,
      "popularity": 19.434672,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "The Game",
      "budget": 50000000,
      "revenue": 109423648,
      "vote_average": 7.5,
      "popularity": 62.925175,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Silent Hill",
      "budget": 50000000,
      "revenue": 97607453,
      "vote_average": 6.3,
      "popularity": 32.927994,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "American Reunion",
      "budget": 50000000,
      "revenue": 234989584,
      "vote_average": 6.1,
      "popularity": 39.920035,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "The Negotiator",
      "budget": 50000000,
      "revenue": 44547681,
      "vote_average": 6.8,
      "popularity": 28.725621,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Into the Storm",
      "budget": 50000000,
      "revenue": 160602194,
      "vote_average": 5.8,
      "popularity": 20.566554,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Beverly Hills Cop III",
      "budget": 50000000,
      "revenue": 119208989,
      "vote_average": 5.5,
      "popularity": 20.333953,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "Gremlins 2: The New Batch",
      "budget": 50000000,
      "revenue": 41482207,
      "vote_average": 6.2,
      "popularity": 33.98637,
      "genre": "Comedy",
      "year": 1990.0
    },
    {
      "title": "The Judge",
      "budget": 50000000,
      "revenue": 83719388,
      "vote_average": 7.2,
      "popularity": 42.472324,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Resident Evil: Apocalypse",
      "budget": 45000000,
      "revenue": 129394835,
      "vote_average": 6.1,
      "popularity": 29.880122,
      "genre": "Horror",
      "year": 2004.0
    },
    {
      "title": "Bridget Jones: The Edge of Reason",
      "budget": 50000000,
      "revenue": 40203020,
      "vote_average": 6.1,
      "popularity": 28.803802,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Out of Time",
      "budget": 50000000,
      "revenue": 55495563,
      "vote_average": 6.1,
      "popularity": 14.993459,
      "genre": "Thriller",
      "year": 2003.0
    },
    {
      "title": "On Deadly Ground",
      "budget": 50000000,
      "revenue": 49000000,
      "vote_average": 4.5,
      "popularity": 9.114168,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "The Adventures of Sharkboy and Lavagirl",
      "budget": 50000000,
      "revenue": 69425966,
      "vote_average": 4.4,
      "popularity": 12.31101,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "The Beach",
      "budget": 40000000,
      "revenue": 144056873,
      "vote_average": 6.3,
      "popularity": 41.362082,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Raising Helen",
      "budget": 50000000,
      "revenue": 49718611,
      "vote_average": 5.9,
      "popularity": 13.298205,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Ninja Assassin",
      "budget": 40000000,
      "revenue": 60462347,
      "vote_average": 6.2,
      "popularity": 19.085403,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Striptease",
      "budget": 50000000,
      "revenue": 113309743,
      "vote_average": 4.4,
      "popularity": 11.106006,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Marmaduke",
      "budget": 50000000,
      "revenue": 83761844,
      "vote_average": 5.0,
      "popularity": 12.25622,
      "genre": "Family",
      "year": 2010.0
    },
    {
      "title": "Hereafter",
      "budget": 50000000,
      "revenue": 105197635,
      "vote_average": 5.8,
      "popularity": 13.365715,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Murder by Numbers",
      "budget": 50000000,
      "revenue": 56714147,
      "vote_average": 6.0,
      "popularity": 16.167093,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "Assassins",
      "budget": 50000000,
      "revenue": 30303072,
      "vote_average": 6.0,
      "popularity": 23.073933,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Hannibal Rising",
      "budget": 50000000,
      "revenue": 82169884,
      "vote_average": 6.0,
      "popularity": 6.567065,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "The Story of Us",
      "budget": 50000000,
      "revenue": 58900031,
      "vote_average": 5.9,
      "popularity": 6.22577,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Host",
      "budget": 44000000,
      "revenue": 63327201,
      "vote_average": 6.0,
      "popularity": 42.933027,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Basic",
      "budget": 50000000,
      "revenue": 42792561,
      "vote_average": 6.2,
      "popularity": 19.226763,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Blood Work",
      "budget": 50000000,
      "revenue": 26199517,
      "vote_average": 6.1,
      "popularity": 10.089065,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "The International",
      "budget": 50000000,
      "revenue": 60161391,
      "vote_average": 6.0,
      "popularity": 13.391833,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Escape from L.A.",
      "budget": 50000000,
      "revenue": 42277365,
      "vote_average": 5.6,
      "popularity": 21.637234,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "The Iron Giant",
      "budget": 70000000,
      "revenue": 23159305,
      "vote_average": 7.6,
      "popularity": 61.245957,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "The Life Aquatic with Steve Zissou",
      "budget": 50000000,
      "revenue": 34808403,
      "vote_average": 7.1,
      "popularity": 25.237969,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Free State of Jones",
      "budget": 50000000,
      "revenue": 25035950,
      "vote_average": 6.6,
      "popularity": 21.589393,
      "genre": "War",
      "year": 2016.0
    },
    {
      "title": "The Life of David Gale",
      "budget": 50000000,
      "revenue": 38955598,
      "vote_average": 7.3,
      "popularity": 22.442241,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Run All Night",
      "budget": 50000000,
      "revenue": 71561644,
      "vote_average": 6.3,
      "popularity": 74.64653,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Eastern Promises",
      "budget": 51500000,
      "revenue": 55112356,
      "vote_average": 7.2,
      "popularity": 35.481169,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "Into the Blue",
      "budget": 50000000,
      "revenue": 44434439,
      "vote_average": 5.8,
      "popularity": 14.723467,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "The Messenger: The Story of Joan of Arc",
      "budget": 60000000,
      "revenue": 66976317,
      "vote_average": 6.2,
      "popularity": 21.084542,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "Your Highness",
      "budget": 49900000,
      "revenue": 26121638,
      "vote_average": 5.2,
      "popularity": 21.408222,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Dream House",
      "budget": 50000000,
      "revenue": 38502340,
      "vote_average": 5.8,
      "popularity": 19.267479,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Mad City",
      "budget": 50000000,
      "revenue": 10541523,
      "vote_average": 5.9,
      "popularity": 3.314004,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Baby's Day Out",
      "budget": 50000000,
      "revenue": 16671505,
      "vote_average": 5.8,
      "popularity": 21.312186,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "The Scarlet Letter",
      "budget": 50000000,
      "revenue": 10382407,
      "vote_average": 5.5,
      "popularity": 7.44268,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "Fair Game",
      "budget": 22000000,
      "revenue": 24188922,
      "vote_average": 6.5,
      "popularity": 12.54949,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Domino",
      "budget": 50000000,
      "revenue": 22944502,
      "vote_average": 6.0,
      "popularity": 18.394571,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Jade",
      "budget": 50000000,
      "revenue": 9851610,
      "vote_average": 5.2,
      "popularity": 8.189406,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Gamer",
      "budget": 50000000,
      "revenue": 40828540,
      "vote_average": 5.6,
      "popularity": 27.631262,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Beautiful Creatures",
      "budget": 60000000,
      "revenue": 60052138,
      "vote_average": 5.6,
      "popularity": 40.721373,
      "genre": "Fantasy",
      "year": 2013.0
    },
    {
      "title": "Zoolander 2",
      "budget": 50000000,
      "revenue": 55969000,
      "vote_average": 4.7,
      "popularity": 37.253774,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "The Big Bounce",
      "budget": 50000000,
      "revenue": 6808550,
      "vote_average": 5.0,
      "popularity": 6.397388,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Drive Angry",
      "budget": 50000000,
      "revenue": 28931401,
      "vote_average": 5.3,
      "popularity": 30.387148,
      "genre": "Fantasy",
      "year": 2011.0
    },
    {
      "title": "Street Fighter: The Legend of Chun-Li",
      "budget": 50000000,
      "revenue": 12764201,
      "vote_average": 3.9,
      "popularity": 8.139676,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "The One",
      "budget": 49000000,
      "revenue": 72700000,
      "vote_average": 5.7,
      "popularity": 21.746245,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The Adventures of Ford Fairlane",
      "budget": 49000000,
      "revenue": 20423389,
      "vote_average": 6.2,
      "popularity": 2.808428,
      "genre": "Action",
      "year": 1990.0
    },
    {
      "title": "The Boat That Rocked",
      "budget": 50000000,
      "revenue": 36348784,
      "vote_average": 7.2,
      "popularity": 31.02233,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Traffic",
      "budget": 48000000,
      "revenue": 207515725,
      "vote_average": 6.9,
      "popularity": 25.170217,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "Indiana Jones and the Last Crusade",
      "budget": 48000000,
      "revenue": 474171806,
      "vote_average": 7.6,
      "popularity": 80.972475,
      "genre": "Adventure",
      "year": 1989.0
    },
    {
      "title": "Chappie",
      "budget": 49000000,
      "revenue": 104399548,
      "vote_average": 6.6,
      "popularity": 116.700319,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "The Bone Collector",
      "budget": 73000000,
      "revenue": 151493655,
      "vote_average": 6.5,
      "popularity": 33.884459,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Panic Room",
      "budget": 48000000,
      "revenue": 196397415,
      "vote_average": 6.5,
      "popularity": 53.043124,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "Three Kings",
      "budget": 75000000,
      "revenue": 108000000,
      "vote_average": 6.6,
      "popularity": 34.973086,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Child 44",
      "budget": 50000000,
      "revenue": 3324330,
      "vote_average": 6.1,
      "popularity": 40.371098,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Rat Race",
      "budget": 48000000,
      "revenue": 85498534,
      "vote_average": 6.0,
      "popularity": 18.60049,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "K-PAX",
      "budget": 48000000,
      "revenue": 50315140,
      "vote_average": 7.1,
      "popularity": 30.920075,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Bedazzled",
      "budget": 48000000,
      "revenue": 90383208,
      "vote_average": 5.6,
      "popularity": 19.348007,
      "genre": "Fantasy",
      "year": 2000.0
    },
    {
      "title": "The Cotton Club",
      "budget": 58000000,
      "revenue": 25928721,
      "vote_average": 6.6,
      "popularity": 8.59075,
      "genre": "Music",
      "year": 1984.0
    },
    {
      "title": "3:10 to Yuma",
      "budget": 55000000,
      "revenue": 70016220,
      "vote_average": 6.9,
      "popularity": 48.801089,
      "genre": "Western",
      "year": 2007.0
    },
    {
      "title": "Taken 3",
      "budget": 48000000,
      "revenue": 325771424,
      "vote_average": 6.1,
      "popularity": 88.844777,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Out of Sight",
      "budget": 48000000,
      "revenue": 77745568,
      "vote_average": 6.5,
      "popularity": 16.000178,
      "genre": "Romance",
      "year": 1998.0
    },
    {
      "title": "The Cable Guy",
      "budget": 47000000,
      "revenue": 102825796,
      "vote_average": 5.7,
      "popularity": 19.525659,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Dick Tracy",
      "budget": 47000000,
      "revenue": 103738726,
      "vote_average": 5.9,
      "popularity": 7.859226,
      "genre": "Adventure",
      "year": 1990.0
    },
    {
      "title": "The Thomas Crown Affair",
      "budget": 48000000,
      "revenue": 124305181,
      "vote_average": 6.6,
      "popularity": 18.102572,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Riding in Cars with Boys",
      "budget": 48000000,
      "revenue": 35743308,
      "vote_average": 6.5,
      "popularity": 7.226115,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "First Blood",
      "budget": 15000000,
      "revenue": 125212904,
      "vote_average": 7.2,
      "popularity": 63.071046,
      "genre": "Action",
      "year": 1982.0
    },
    {
      "title": "Happily N'Ever After",
      "budget": 47000000,
      "revenue": 38085778,
      "vote_average": 4.6,
      "popularity": 10.410933,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "Mary Reilly",
      "budget": 47000000,
      "revenue": 12379402,
      "vote_average": 5.7,
      "popularity": 6.067212,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "My Best Friend's Wedding",
      "budget": 38000000,
      "revenue": 299288605,
      "vote_average": 6.3,
      "popularity": 15.401855,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Insomnia",
      "budget": 46000000,
      "revenue": 113714830,
      "vote_average": 6.8,
      "popularity": 41.322708,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "Star Trek: First Contact",
      "budget": 46000000,
      "revenue": 150000000,
      "vote_average": 7.0,
      "popularity": 25.6713,
      "genre": "Science Fiction",
      "year": 1996.0
    },
    {
      "title": "Jonah Hex",
      "budget": 47000000,
      "revenue": 10539000,
      "vote_average": 4.4,
      "popularity": 22.581313,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Courage Under Fire",
      "budget": 46000000,
      "revenue": 100860818,
      "vote_average": 6.2,
      "popularity": 12.971122,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Liar Liar",
      "budget": 45000000,
      "revenue": 181000000,
      "vote_average": 6.4,
      "popularity": 26.721386,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "The Infiltrator",
      "budget": 25000000,
      "revenue": 15436808,
      "vote_average": 6.6,
      "popularity": 24.672234,
      "genre": "Crime",
      "year": 2016.0
    },
    {
      "title": "Inchon",
      "budget": 46000000,
      "revenue": 5200000,
      "vote_average": 6.5,
      "popularity": 0.146783,
      "genre": "Drama",
      "year": 1981.0
    },
    {
      "title": "The Flintstones",
      "budget": 46000000,
      "revenue": 341631208,
      "vote_average": 5.0,
      "popularity": 28.964162,
      "genre": "Fantasy",
      "year": 1994.0
    },
    {
      "title": "Taken 2",
      "budget": 45000000,
      "revenue": 376141306,
      "vote_average": 6.1,
      "popularity": 49.353524,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Scary Movie 3",
      "budget": 48000000,
      "revenue": 220673217,
      "vote_average": 5.8,
      "popularity": 36.585509,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Miss Congeniality",
      "budget": 45000000,
      "revenue": 212000000,
      "vote_average": 6.1,
      "popularity": 32.624355,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Journey to the Center of the Earth",
      "budget": 45000000,
      "revenue": 101702060,
      "vote_average": 5.8,
      "popularity": 53.090422,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Princess Diaries 2: Royal Engagement",
      "budget": 40000000,
      "revenue": 95149435,
      "vote_average": 6.0,
      "popularity": 30.002907,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Pelican Brief",
      "budget": 45000000,
      "revenue": 195268056,
      "vote_average": 6.3,
      "popularity": 17.923254,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "The Client",
      "budget": 45000000,
      "revenue": 117615211,
      "vote_average": 6.4,
      "popularity": 17.746719,
      "genre": "Drama",
      "year": 1994.0
    },
    {
      "title": "The Bucket List",
      "budget": 45000000,
      "revenue": 175372502,
      "vote_average": 7.0,
      "popularity": 31.305336,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Patriot Games",
      "budget": 45000000,
      "revenue": 178051587,
      "vote_average": 6.3,
      "popularity": 19.637704,
      "genre": "Drama",
      "year": 1992.0
    },
    {
      "title": "Monster-in-Law",
      "budget": 43000000,
      "revenue": 154749918,
      "vote_average": 5.6,
      "popularity": 10.411996,
      "genre": "Romance",
      "year": 2005.0
    },
    {
      "title": "Prisoners",
      "budget": 46000000,
      "revenue": 122126687,
      "vote_average": 7.9,
      "popularity": 88.496873,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Training Day",
      "budget": 45000000,
      "revenue": 104876233,
      "vote_average": 7.3,
      "popularity": 52.081131,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Galaxy Quest",
      "budget": 45000000,
      "revenue": 90683916,
      "vote_average": 6.9,
      "popularity": 30.816341,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Scary Movie 2",
      "budget": 45000000,
      "revenue": 141220678,
      "vote_average": 5.4,
      "popularity": 35.376971,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The Muppets",
      "budget": 45000000,
      "revenue": 165184237,
      "vote_average": 6.5,
      "popularity": 17.047276,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Blade",
      "budget": 45000000,
      "revenue": 131183530,
      "vote_average": 6.5,
      "popularity": 43.815492,
      "genre": "Horror",
      "year": 1998.0
    },
    {
      "title": "Coach Carter",
      "budget": 30000000,
      "revenue": 76669806,
      "vote_average": 7.3,
      "popularity": 23.234651,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Changing Lanes",
      "budget": 45000000,
      "revenue": 94935764,
      "vote_average": 5.9,
      "popularity": 17.270539,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Anaconda",
      "budget": 45000000,
      "revenue": 136885767,
      "vote_average": 4.7,
      "popularity": 27.684779,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "Coyote Ugly",
      "budget": 45000000,
      "revenue": 113916474,
      "vote_average": 5.8,
      "popularity": 26.79781,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Love Actually",
      "budget": 40000000,
      "revenue": 244931766,
      "vote_average": 7.0,
      "popularity": 37.073127,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "A Bug's Life",
      "budget": 120000000,
      "revenue": 363258859,
      "vote_average": 6.8,
      "popularity": 87.350802,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "From Hell",
      "budget": 35000000,
      "revenue": 74558115,
      "vote_average": 6.6,
      "popularity": 26.134678,
      "genre": "Horror",
      "year": 2001.0
    },
    {
      "title": "The Specialist",
      "budget": 45000000,
      "revenue": 170362582,
      "vote_average": 5.5,
      "popularity": 16.582709,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "Tin Cup",
      "budget": 45000000,
      "revenue": 53854588,
      "vote_average": 5.9,
      "popularity": 10.731574,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Kicking & Screaming",
      "budget": 45000000,
      "revenue": 56070433,
      "vote_average": 5.6,
      "popularity": 8.99269,
      "genre": "Romance",
      "year": 2005.0
    },
    {
      "title": "The Hitchhiker's Guide to the Galaxy",
      "budget": 50000000,
      "revenue": 104478416,
      "vote_average": 6.6,
      "popularity": 51.742065,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Resident Evil: Extinction",
      "budget": 45000000,
      "revenue": 148412065,
      "vote_average": 6.1,
      "popularity": 12.06538,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "Blended",
      "budget": 40000000,
      "revenue": 123494610,
      "vote_average": 6.6,
      "popularity": 44.120328,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Last Holiday",
      "budget": 45000000,
      "revenue": 38399961,
      "vote_average": 6.4,
      "popularity": 6.156015,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Savages",
      "budget": 45000000,
      "revenue": 82966152,
      "vote_average": 6.2,
      "popularity": 31.856589,
      "genre": "Crime",
      "year": 2012.0
    },
    {
      "title": "Cellular",
      "budget": 25000000,
      "revenue": 56422687,
      "vote_average": 6.1,
      "popularity": 24.459948,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Johnny English",
      "budget": 40000000,
      "revenue": 160583018,
      "vote_average": 6.0,
      "popularity": 28.029015,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "The Ant Bully",
      "budget": 50000000,
      "revenue": 55181129,
      "vote_average": 5.5,
      "popularity": 20.239061,
      "genre": "Fantasy",
      "year": 2006.0
    },
    {
      "title": "Dune",
      "budget": 40000000,
      "revenue": 30925690,
      "vote_average": 6.5,
      "popularity": 25.876582,
      "genre": "Action",
      "year": 1984.0
    },
    {
      "title": "Revolutionary Road",
      "budget": 35000000,
      "revenue": 75225693,
      "vote_average": 6.7,
      "popularity": 20.360549,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "16 Blocks",
      "budget": 55000000,
      "revenue": 65664721,
      "vote_average": 6.2,
      "popularity": 32.31022,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Babylon A.D.",
      "budget": 70000000,
      "revenue": 72108608,
      "vote_average": 5.4,
      "popularity": 27.568194,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Aliens in the Attic",
      "budget": 45000000,
      "revenue": 57881056,
      "vote_average": 5.3,
      "popularity": 13.707183,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "The Pledge",
      "budget": 35000000,
      "revenue": 29400000,
      "vote_average": 6.5,
      "popularity": 12.495436,
      "genre": "Crime",
      "year": 2001.0
    },
    {
      "title": "The Producers",
      "budget": 45000000,
      "revenue": 38058335,
      "vote_average": 6.1,
      "popularity": 6.803965,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "The Phantom",
      "budget": 45000000,
      "revenue": 17300889,
      "vote_average": 4.7,
      "popularity": 9.025236,
      "genre": "Adventure",
      "year": 1996.0
    },
    {
      "title": "Nixon",
      "budget": 44000000,
      "revenue": 13681765,
      "vote_average": 7.1,
      "popularity": 3.770161,
      "genre": "History",
      "year": 1995.0
    },
    {
      "title": "The Ghost Writer",
      "budget": 45000000,
      "revenue": 60222298,
      "vote_average": 6.7,
      "popularity": 21.118196,
      "genre": "Thriller",
      "year": 2010.0
    },
    {
      "title": "Deep Rising",
      "budget": 45000000,
      "revenue": 11203026,
      "vote_average": 6.0,
      "popularity": 6.513856,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "Miracle at St. Anna",
      "budget": 45000000,
      "revenue": 9323833,
      "vote_average": 6.3,
      "popularity": 11.387408,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Bangkok Dangerous",
      "budget": 45000000,
      "revenue": 42487390,
      "vote_average": 5.0,
      "popularity": 14.813057,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Big Trouble",
      "budget": 40000000,
      "revenue": 8493890,
      "vote_average": 6.3,
      "popularity": 5.201688,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Love in the Time of Cholera",
      "budget": 45000000,
      "revenue": 4607608,
      "vote_average": 6.4,
      "popularity": 5.361699,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Shadow Conspiracy",
      "budget": 45000000,
      "revenue": 2154540,
      "vote_average": 4.0,
      "popularity": 3.848893,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Johnny English Reborn",
      "budget": 45000000,
      "revenue": 160078586,
      "vote_average": 6.0,
      "popularity": 35.6585,
      "genre": "Crime",
      "year": 2011.0
    },
    {
      "title": "Argo",
      "budget": 44500000,
      "revenue": 232324128,
      "vote_average": 7.1,
      "popularity": 62.01056,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "The Fugitive",
      "budget": 44000000,
      "revenue": 368875760,
      "vote_average": 7.2,
      "popularity": 54.884297,
      "genre": "Adventure",
      "year": 1993.0
    },
    {
      "title": "The Bounty Hunter",
      "budget": 40000000,
      "revenue": 136000000,
      "vote_average": 5.5,
      "popularity": 33.747825,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Sleepers",
      "budget": 44000000,
      "revenue": 165615285,
      "vote_average": 7.3,
      "popularity": 16.245068,
      "genre": "Crime",
      "year": 1996.0
    },
    {
      "title": "Rambo: First Blood Part II",
      "budget": 44000000,
      "revenue": 300400432,
      "vote_average": 6.3,
      "popularity": 38.653969,
      "genre": "Action",
      "year": 1985.0
    },
    {
      "title": "Pinocchio",
      "budget": 2600000,
      "revenue": 84300000,
      "vote_average": 6.9,
      "popularity": 46.007991,
      "genre": "Animation",
      "year": 1940.0
    },
    {
      "title": "Heaven's Gate",
      "budget": 44000000,
      "revenue": 3484331,
      "vote_average": 6.4,
      "popularity": 5.380124,
      "genre": "Action",
      "year": 1980.0
    },
    {
      "title": "Underworld: Evolution",
      "budget": 50000000,
      "revenue": 111340801,
      "vote_average": 6.4,
      "popularity": 49.020045,
      "genre": "Fantasy",
      "year": 2006.0
    },
    {
      "title": "Victor Frankenstein",
      "budget": 40000000,
      "revenue": 34227298,
      "vote_average": 5.6,
      "popularity": 24.821138,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Finding Forrester",
      "budget": 43000000,
      "revenue": 80049764,
      "vote_average": 7.0,
      "popularity": 19.043286,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Unleashed",
      "budget": 45000000,
      "revenue": 50871113,
      "vote_average": 6.6,
      "popularity": 25.999888,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "The Sweetest Thing",
      "budget": 43000000,
      "revenue": 68696770,
      "vote_average": 5.3,
      "popularity": 18.65632,
      "genre": "Romance",
      "year": 2002.0
    },
    {
      "title": "The Firm",
      "budget": 42000000,
      "revenue": 270248367,
      "vote_average": 6.6,
      "popularity": 23.736535,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "Charlie St. Cloud",
      "budget": 44000000,
      "revenue": 48190704,
      "vote_average": 6.8,
      "popularity": 21.75433,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Mechanic",
      "budget": 40000000,
      "revenue": 51070807,
      "vote_average": 6.3,
      "popularity": 44.094856,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "21 Jump Street",
      "budget": 42000000,
      "revenue": 201585328,
      "vote_average": 6.7,
      "popularity": 62.714026,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Notting Hill",
      "budget": 42000000,
      "revenue": 363889678,
      "vote_average": 7.0,
      "popularity": 28.969151,
      "genre": "Romance",
      "year": 1999.0
    },
    {
      "title": "Chicken Run",
      "budget": 45000000,
      "revenue": 224834564,
      "vote_average": 6.5,
      "popularity": 31.789029,
      "genre": "Animation",
      "year": 2000.0
    },
    {
      "title": "Along Came Polly",
      "budget": 42000000,
      "revenue": 171963386,
      "vote_average": 5.8,
      "popularity": 33.238296,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Boomerang",
      "budget": 40000000,
      "revenue": 70100000,
      "vote_average": 5.4,
      "popularity": 6.420434,
      "genre": "Comedy",
      "year": 1992.0
    },
    {
      "title": "The Heat",
      "budget": 43000000,
      "revenue": 158674180,
      "vote_average": 6.5,
      "popularity": 37.654688,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Cleopatra",
      "budget": 31115000,
      "revenue": 71000000,
      "vote_average": 6.7,
      "popularity": 13.244365,
      "genre": "Drama",
      "year": 1963.0
    },
    {
      "title": "High Crimes",
      "budget": 42000000,
      "revenue": 63781810,
      "vote_average": 6.1,
      "popularity": 14.046705,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Mothman Prophecies",
      "budget": 32000000,
      "revenue": 55157539,
      "vote_average": 6.1,
      "popularity": 14.733513,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Licence to Kill",
      "budget": 32000000,
      "revenue": 156167015,
      "vote_average": 5.9,
      "popularity": 28.22119,
      "genre": "Adventure",
      "year": 1989.0
    },
    {
      "title": "Red Riding Hood",
      "budget": 42000000,
      "revenue": 89162162,
      "vote_average": 5.6,
      "popularity": 45.151657,
      "genre": "Fantasy",
      "year": 2011.0
    },
    {
      "title": "15 Minutes",
      "budget": 60000000,
      "revenue": 56359980,
      "vote_average": 5.7,
      "popularity": 15.205371,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Super Mario Bros.",
      "budget": 48000000,
      "revenue": 20915465,
      "vote_average": 4.0,
      "popularity": 14.587367,
      "genre": "Adventure",
      "year": 1993.0
    },
    {
      "title": "Lord of War",
      "budget": 42000000,
      "revenue": 24127895,
      "vote_average": 7.0,
      "popularity": 34.828241,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Hero",
      "budget": 31000000,
      "revenue": 177394432,
      "vote_average": 7.2,
      "popularity": 23.607392,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "One for the Money",
      "budget": 40000000,
      "revenue": 36893721,
      "vote_average": 5.3,
      "popularity": 19.438503,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "The Interview",
      "budget": 44000000,
      "revenue": 12342632,
      "vote_average": 6.1,
      "popularity": 74.168016,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "The Warrior's Way",
      "budget": 42000000,
      "revenue": 11087569,
      "vote_average": 6.3,
      "popularity": 7.349497,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Micmacs",
      "budget": 33000000,
      "revenue": 14000000,
      "vote_average": 6.8,
      "popularity": 7.663515,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "8 Mile",
      "budget": 41000000,
      "revenue": 215000000,
      "vote_average": 6.8,
      "popularity": 32.798571,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "A Knight's Tale",
      "budget": 65000000,
      "revenue": 117487473,
      "vote_average": 6.6,
      "popularity": 36.670399,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "The Sixth Sense",
      "budget": 40000000,
      "revenue": 672806292,
      "vote_average": 7.7,
      "popularity": 73.085576,
      "genre": "Mystery",
      "year": 1999.0
    },
    {
      "title": "Man on a Ledge",
      "budget": 42000000,
      "revenue": 46221189,
      "vote_average": 6.2,
      "popularity": 34.041407,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "The Big Year",
      "budget": 41000000,
      "revenue": 7448385,
      "vote_average": 5.6,
      "popularity": 9.419726,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "The Karate Kid",
      "budget": 8000000,
      "revenue": 90815558,
      "vote_average": 6.9,
      "popularity": 28.456572,
      "genre": "Drama",
      "year": 1984.0
    },
    {
      "title": "American Hustle",
      "budget": 40000000,
      "revenue": 251171807,
      "vote_average": 6.8,
      "popularity": 49.664128,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Proposal",
      "budget": 40000000,
      "revenue": 317375031,
      "vote_average": 6.7,
      "popularity": 36.238968,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Double Jeopardy",
      "budget": 70000000,
      "revenue": 177841558,
      "vote_average": 6.2,
      "popularity": 19.439386,
      "genre": "Crime",
      "year": 1999.0
    },
    {
      "title": "Back to the Future Part II",
      "budget": 40000000,
      "revenue": 332000000,
      "vote_average": 7.4,
      "popularity": 43.345252,
      "genre": "Adventure",
      "year": 1989.0
    },
    {
      "title": "Lucy",
      "budget": 40000000,
      "revenue": 126546825,
      "vote_average": 6.3,
      "popularity": 115.241998,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Fifty Shades of Grey",
      "budget": 40000000,
      "revenue": 571006128,
      "vote_average": 5.2,
      "popularity": 98.755657,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Spy Kids 3-D: Game Over",
      "budget": 38000000,
      "revenue": 197011982,
      "vote_average": 4.7,
      "popularity": 21.998734,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "A Time to Kill",
      "budget": 40000000,
      "revenue": 152266007,
      "vote_average": 7.0,
      "popularity": 25.219805,
      "genre": "Crime",
      "year": 1996.0
    },
    {
      "title": "Cheaper by the Dozen",
      "budget": 40000000,
      "revenue": 190212113,
      "vote_average": 6.0,
      "popularity": 26.516624,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Lone Survivor",
      "budget": 40000000,
      "revenue": 149295601,
      "vote_average": 7.4,
      "popularity": 37.084384,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "A League of Their Own",
      "budget": 40000000,
      "revenue": 107458785,
      "vote_average": 6.7,
      "popularity": 21.661028,
      "genre": "Comedy",
      "year": 1992.0
    },
    {
      "title": "The Conjuring 2",
      "budget": 40000000,
      "revenue": 320170008,
      "vote_average": 7.0,
      "popularity": 68.794673,
      "genre": "Horror",
      "year": 2016.0
    },
    {
      "title": "The Social Network",
      "budget": 40000000,
      "revenue": 224920315,
      "vote_average": 7.1,
      "popularity": 69.27822,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "He's Just Not That Into You",
      "budget": 40000000,
      "revenue": 177259441,
      "vote_average": 6.2,
      "popularity": 26.253357,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Scary Movie 4",
      "budget": 45000000,
      "revenue": 178262620,
      "vote_average": 5.3,
      "popularity": 32.549282,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Scream 3",
      "budget": 40000000,
      "revenue": 161834276,
      "vote_average": 5.7,
      "popularity": 24.992057,
      "genre": "Horror",
      "year": 2000.0
    },
    {
      "title": "Back to the Future Part III",
      "budget": 40000000,
      "revenue": 244527583,
      "vote_average": 7.1,
      "popularity": 45.769562,
      "genre": "Adventure",
      "year": 1990.0
    },
    {
      "title": "Get Hard",
      "budget": 40000000,
      "revenue": 111811453,
      "vote_average": 5.9,
      "popularity": 36.301202,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Dracula",
      "budget": 40000000,
      "revenue": 215862692,
      "vote_average": 7.1,
      "popularity": 45.022964,
      "genre": "Romance",
      "year": 1992.0
    },
    {
      "title": "Julie & Julia",
      "budget": 40000000,
      "revenue": 129540499,
      "vote_average": 6.6,
      "popularity": 22.853006,
      "genre": "Romance",
      "year": 2009.0
    },
    {
      "title": "42",
      "budget": 40000000,
      "revenue": 95020213,
      "vote_average": 6.8,
      "popularity": 31.884559,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Talented Mr. Ripley",
      "budget": 40000000,
      "revenue": 128798265,
      "vote_average": 7.0,
      "popularity": 31.385257,
      "genre": "Thriller",
      "year": 1999.0
    },
    {
      "title": "Dumb and Dumber To",
      "budget": 40000000,
      "revenue": 169837010,
      "vote_average": 5.4,
      "popularity": 67.767785,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Eight Below",
      "budget": 40000000,
      "revenue": 120455994,
      "vote_average": 6.7,
      "popularity": 24.287306,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "The Intern",
      "budget": 35000000,
      "revenue": 194564672,
      "vote_average": 7.1,
      "popularity": 53.114573,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Ride Along 2",
      "budget": 40000000,
      "revenue": 124827316,
      "vote_average": 6.1,
      "popularity": 25.136082,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "The Last of the Mohicans",
      "budget": 40000000,
      "revenue": 75505856,
      "vote_average": 7.1,
      "popularity": 37.776566,
      "genre": "Action",
      "year": 1992.0
    },
    {
      "title": "Ray",
      "budget": 40000000,
      "revenue": 124731534,
      "vote_average": 7.2,
      "popularity": 21.743321,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Sin City",
      "budget": 40000000,
      "revenue": 158733820,
      "vote_average": 7.2,
      "popularity": 66.003433,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Vantage Point",
      "budget": 40000000,
      "revenue": 151161491,
      "vote_average": 6.2,
      "popularity": 24.862767,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "I Love You, Man",
      "budget": 41000000,
      "revenue": 91636986,
      "vote_average": 6.5,
      "popularity": 25.391899,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Shallow Hal",
      "budget": 40000000,
      "revenue": 141069860,
      "vote_average": 5.7,
      "popularity": 29.854773,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "JFK",
      "budget": 40000000,
      "revenue": 205405498,
      "vote_average": 7.5,
      "popularity": 26.82041,
      "genre": "Drama",
      "year": 1991.0
    },
    {
      "title": "Big Momma's House 2",
      "budget": 40000000,
      "revenue": 138259062,
      "vote_average": 5.4,
      "popularity": 17.61292,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "The Mexican",
      "budget": 57000000,
      "revenue": 147845033,
      "vote_average": 5.8,
      "popularity": 21.021809,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "17 Again",
      "budget": 20000000,
      "revenue": 136267476,
      "vote_average": 6.1,
      "popularity": 52.571674,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Other Woman",
      "budget": 40000000,
      "revenue": 196781193,
      "vote_average": 6.2,
      "popularity": 34.519636,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "The Final Destination",
      "budget": 40000000,
      "revenue": 186167139,
      "vote_average": 5.4,
      "popularity": 32.478077,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "Bridge of Spies",
      "budget": 40000000,
      "revenue": 165478348,
      "vote_average": 7.2,
      "popularity": 48.445978,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Behind Enemy Lines",
      "budget": 40000000,
      "revenue": 91753202,
      "vote_average": 6.0,
      "popularity": 24.012986,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Get Him to the Greek",
      "budget": 40000000,
      "revenue": 90029656,
      "vote_average": 5.9,
      "popularity": 17.869443,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Shall We Dance?",
      "budget": 50000000,
      "revenue": 170128460,
      "vote_average": 5.9,
      "popularity": 14.231899,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Small Soldiers",
      "budget": 40000000,
      "revenue": 54682547,
      "vote_average": 6.2,
      "popularity": 23.088571,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Spawn",
      "budget": 40000000,
      "revenue": 87840042,
      "vote_average": 5.0,
      "popularity": 19.833664,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "The Count of Monte Cristo",
      "budget": 35000000,
      "revenue": 75395048,
      "vote_average": 7.3,
      "popularity": 26.595983,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "The Lincoln Lawyer",
      "budget": 40000000,
      "revenue": 85412898,
      "vote_average": 7.0,
      "popularity": 26.072228,
      "genre": "Crime",
      "year": 2011.0
    },
    {
      "title": "Unknown",
      "budget": 30000000,
      "revenue": 130786397,
      "vote_average": 6.5,
      "popularity": 38.643914,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The Prestige",
      "budget": 40000000,
      "revenue": 109676311,
      "vote_average": 8.0,
      "popularity": 74.440708,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Horrible Bosses 2",
      "budget": 42000000,
      "revenue": 107670357,
      "vote_average": 6.1,
      "popularity": 82.185281,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Escape from Planet Earth",
      "budget": 40000000,
      "revenue": 74597643,
      "vote_average": 5.7,
      "popularity": 18.14218,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Apocalypto",
      "budget": 40000000,
      "revenue": 120175290,
      "vote_average": 7.3,
      "popularity": 41.570047,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Living Daylights",
      "budget": 40000000,
      "revenue": 191185897,
      "vote_average": 6.2,
      "popularity": 23.331459,
      "genre": "Action",
      "year": 1987.0
    },
    {
      "title": "Predators",
      "budget": 40000000,
      "revenue": 126248813,
      "vote_average": 6.0,
      "popularity": 47.649554,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Secret Window",
      "budget": 40000000,
      "revenue": 92913171,
      "vote_average": 6.4,
      "popularity": 32.908414,
      "genre": "Thriller",
      "year": 2004.0
    },
    {
      "title": "The Lake House",
      "budget": 40000000,
      "revenue": 114830111,
      "vote_average": 6.5,
      "popularity": 29.88736,
      "genre": "Romance",
      "year": 2006.0
    },
    {
      "title": "The Skeleton Key",
      "budget": 43000000,
      "revenue": 91974818,
      "vote_average": 6.4,
      "popularity": 29.105407,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Made of Honor",
      "budget": 40000000,
      "revenue": 84601681,
      "vote_average": 6.0,
      "popularity": 19.574774,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Jersey Boys",
      "budget": 40000000,
      "revenue": 67347013,
      "vote_average": 6.8,
      "popularity": 14.199933,
      "genre": "Music",
      "year": 2014.0
    },
    {
      "title": "The Rainmaker",
      "budget": 40000000,
      "revenue": 45916769,
      "vote_average": 6.7,
      "popularity": 12.229516,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Gothika",
      "budget": 40000000,
      "revenue": 141591324,
      "vote_average": 5.8,
      "popularity": 27.303608,
      "genre": "Horror",
      "year": 2003.0
    },
    {
      "title": "Amistad",
      "budget": 36000000,
      "revenue": 74000000,
      "vote_average": 6.8,
      "popularity": 3.698276,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Aliens vs Predator: Requiem",
      "budget": 40000000,
      "revenue": 41797066,
      "vote_average": 4.9,
      "popularity": 39.381913,
      "genre": "Fantasy",
      "year": 2007.0
    },
    {
      "title": "Music and Lyrics",
      "budget": 40000000,
      "revenue": 145896422,
      "vote_average": 6.2,
      "popularity": 17.659032,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Paul",
      "budget": 40000000,
      "revenue": 97552050,
      "vote_average": 6.5,
      "popularity": 43.151268,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "The Guilt Trip",
      "budget": 40000000,
      "revenue": 41863726,
      "vote_average": 5.4,
      "popularity": 15.283444,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Scream 4",
      "budget": 40000000,
      "revenue": 97138686,
      "vote_average": 6.1,
      "popularity": 35.21926,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "8MM",
      "budget": 40000000,
      "revenue": 96618699,
      "vote_average": 6.1,
      "popularity": 25.580272,
      "genre": "Thriller",
      "year": 1999.0
    },
    {
      "title": "The Doors",
      "budget": 38000000,
      "revenue": 34416893,
      "vote_average": 6.7,
      "popularity": 10.794175,
      "genre": "Drama",
      "year": 1991.0
    },
    {
      "title": "Sex Tape",
      "budget": 40000000,
      "revenue": 126069509,
      "vote_average": 5.3,
      "popularity": 72.641296,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Hanging Up",
      "budget": 40000000,
      "revenue": 36037909,
      "vote_average": 5.0,
      "popularity": 3.415534,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Final Destination 5",
      "budget": 47000000,
      "revenue": 157887643,
      "vote_average": 5.9,
      "popularity": 38.555482,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Pay It Forward",
      "budget": 40000000,
      "revenue": 55707411,
      "vote_average": 7.0,
      "popularity": 24.313684,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Fever Pitch",
      "budget": 30000000,
      "revenue": 50451307,
      "vote_average": 5.9,
      "popularity": 9.965073,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "The Shadow",
      "budget": 25000000,
      "revenue": 48063435,
      "vote_average": 5.4,
      "popularity": 8.178203,
      "genre": "Adventure",
      "year": 1994.0
    },
    {
      "title": "Extremely Loud & Incredibly Close",
      "budget": 40000000,
      "revenue": 55247881,
      "vote_average": 6.9,
      "popularity": 31.066874,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Morning Glory",
      "budget": 40000000,
      "revenue": 58785180,
      "vote_average": 6.1,
      "popularity": 22.491388,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Get Rich or Die Tryin'",
      "budget": 40000000,
      "revenue": 46442528,
      "vote_average": 6.3,
      "popularity": 12.885985,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Art of War",
      "budget": 40000000,
      "revenue": 30199105,
      "vote_average": 5.6,
      "popularity": 7.832337,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "Rent",
      "budget": 40000000,
      "revenue": 31670620,
      "vote_average": 6.7,
      "popularity": 10.433667,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Out-of-Towners",
      "budget": 75000000,
      "revenue": 29000000,
      "vote_average": 5.0,
      "popularity": 4.842626,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Island of Dr. Moreau",
      "budget": 40000000,
      "revenue": 49627779,
      "vote_average": 4.6,
      "popularity": 13.210898,
      "genre": "Fantasy",
      "year": 1996.0
    },
    {
      "title": "The Musketeer",
      "budget": 40000000,
      "revenue": 27053815,
      "vote_average": 5.2,
      "popularity": 3.296933,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Sweet November",
      "budget": 40000000,
      "revenue": 65754228,
      "vote_average": 6.4,
      "popularity": 19.372805,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "The Reaping",
      "budget": 40000000,
      "revenue": 62771059,
      "vote_average": 5.4,
      "popularity": 13.445697,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "Mean Streets",
      "budget": 500000,
      "revenue": 3000000,
      "vote_average": 7.2,
      "popularity": 17.002096,
      "genre": "Drama",
      "year": 1973.0
    },
    {
      "title": "Renaissance Man",
      "budget": 40000000,
      "revenue": 24332324,
      "vote_average": 5.9,
      "popularity": 4.516953,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "Colombiana",
      "budget": 40000000,
      "revenue": 60965854,
      "vote_average": 6.5,
      "popularity": 33.785969,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Quest for Camelot",
      "budget": 40000000,
      "revenue": 38172500,
      "vote_average": 6.9,
      "popularity": 16.059443,
      "genre": "Fantasy",
      "year": 1998.0
    },
    {
      "title": "City By The Sea",
      "budget": 40000000,
      "revenue": 22433915,
      "vote_average": 5.7,
      "popularity": 3.476966,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "Torque",
      "budget": 40000000,
      "revenue": 46546197,
      "vote_average": 4.7,
      "popularity": 7.360793,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Showgirls",
      "budget": 45000000,
      "revenue": 20350754,
      "vote_average": 4.9,
      "popularity": 14.513305,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "Marie Antoinette",
      "budget": 40000000,
      "revenue": 60474340,
      "vote_average": 6.5,
      "popularity": 22.364549,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Get Carter",
      "budget": 63600000,
      "revenue": 19412993,
      "vote_average": 4.8,
      "popularity": 4.494788,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Impossible",
      "budget": 42000000,
      "revenue": 180274123,
      "vote_average": 7.0,
      "popularity": 47.559928,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "Ishtar",
      "budget": 55000000,
      "revenue": 14375181,
      "vote_average": 4.2,
      "popularity": 2.410546,
      "genre": "Action",
      "year": 1987.0
    },
    {
      "title": "Fantastic Mr. Fox",
      "budget": 40000000,
      "revenue": 46471023,
      "vote_average": 7.5,
      "popularity": 41.258956,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Life or Something Like It",
      "budget": 40000000,
      "revenue": 16872671,
      "vote_average": 5.7,
      "popularity": 8.980846,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Memoirs of an Invisible Man",
      "budget": 40000000,
      "revenue": 14358033,
      "vote_average": 5.7,
      "popularity": 7.222985,
      "genre": "Comedy",
      "year": 1992.0
    },
    {
      "title": "Am\u00e9lie",
      "budget": 10000000,
      "revenue": 173921954,
      "vote_average": 7.8,
      "popularity": 73.720244,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Alfie",
      "budget": 60000000,
      "revenue": 13395939,
      "vote_average": 5.6,
      "popularity": 15.219263,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Big Miracle",
      "budget": 40000000,
      "revenue": 24719215,
      "vote_average": 6.6,
      "popularity": 8.303696,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "The Deep End of the Ocean",
      "budget": 38000000,
      "revenue": 28121100,
      "vote_average": 5.9,
      "popularity": 4.746085,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "FearDotCom",
      "budget": 40000000,
      "revenue": 18902015,
      "vote_average": 3.2,
      "popularity": 6.756886,
      "genre": "Horror",
      "year": 2002.0
    },
    {
      "title": "Cirque du Freak: The Vampire's Assistant",
      "budget": 40000000,
      "revenue": 28169671,
      "vote_average": 5.5,
      "popularity": 16.424807,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Duplex",
      "budget": 40000000,
      "revenue": 19322135,
      "vote_average": 5.9,
      "popularity": 15.590001,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Universal Soldier: The Return",
      "budget": 45000000,
      "revenue": 10667893,
      "vote_average": 4.2,
      "popularity": 14.566664,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Pandorum",
      "budget": 33000000,
      "revenue": 20645327,
      "vote_average": 6.5,
      "popularity": 28.353517,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Extreme Ops",
      "budget": 40000000,
      "revenue": 10959475,
      "vote_average": 5.0,
      "popularity": 2.911819,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Sunshine",
      "budget": 50000000,
      "revenue": 32017803,
      "vote_average": 7.0,
      "popularity": 51.502884,
      "genre": "Science Fiction",
      "year": 2007.0
    },
    {
      "title": "A Thousand Words",
      "budget": 40000000,
      "revenue": 22044277,
      "vote_average": 6.0,
      "popularity": 13.119133,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "The Gunman",
      "budget": 40000000,
      "revenue": 13644292,
      "vote_average": 5.5,
      "popularity": 26.935458,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Stormbreaker",
      "budget": 40000000,
      "revenue": 23937870,
      "vote_average": 5.1,
      "popularity": 16.282962,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Disturbia",
      "budget": 20000000,
      "revenue": 117760134,
      "vote_average": 6.6,
      "popularity": 31.690456,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "Hackers",
      "budget": 20000000,
      "revenue": 7563728,
      "vote_average": 6.2,
      "popularity": 17.842246,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Snowpiercer",
      "budget": 39200000,
      "revenue": 86758912,
      "vote_average": 6.7,
      "popularity": 64.238688,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Crow",
      "budget": 15000000,
      "revenue": 94000000,
      "vote_average": 7.3,
      "popularity": 44.690107,
      "genre": "Fantasy",
      "year": 1994.0
    },
    {
      "title": "Baahubali: The Beginning",
      "budget": 40000000,
      "revenue": 100000000,
      "vote_average": 7.5,
      "popularity": 16.254032,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "The Time Traveler's Wife",
      "budget": 39000000,
      "revenue": 101229792,
      "vote_average": 6.7,
      "popularity": 37.492928,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Frankenweenie",
      "budget": 39000000,
      "revenue": 35287788,
      "vote_average": 6.6,
      "popularity": 27.908783,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Serenity",
      "budget": 39000000,
      "revenue": 38869464,
      "vote_average": 7.4,
      "popularity": 45.388937,
      "genre": "Science Fiction",
      "year": 2005.0
    },
    {
      "title": "Against the Ropes",
      "budget": 39000000,
      "revenue": 6614280,
      "vote_average": 4.5,
      "popularity": 2.817364,
      "genre": "Romance",
      "year": 2004.0
    },
    {
      "title": "Superman III",
      "budget": 39000000,
      "revenue": 75850624,
      "vote_average": 5.3,
      "popularity": 22.164202,
      "genre": "Comedy",
      "year": 1983.0
    },
    {
      "title": "Grudge Match",
      "budget": 40000000,
      "revenue": 44907260,
      "vote_average": 6.0,
      "popularity": 21.362949,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Red Cliff",
      "budget": 80341000,
      "revenue": 127814609,
      "vote_average": 7.1,
      "popularity": 14.8375,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Sweet Home Alabama",
      "budget": 30000000,
      "revenue": 180622424,
      "vote_average": 6.0,
      "popularity": 18.256028,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "The Ugly Truth",
      "budget": 38000000,
      "revenue": 205298907,
      "vote_average": 6.4,
      "popularity": 22.332927,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Spy Kids 2: The Island of Lost Dreams",
      "budget": 38000000,
      "revenue": 119723358,
      "vote_average": 5.3,
      "popularity": 24.085144,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Star Trek: Generations",
      "budget": 38000000,
      "revenue": 120000000,
      "vote_average": 6.4,
      "popularity": 14.779041,
      "genre": "Science Fiction",
      "year": 1994.0
    },
    {
      "title": "The Grandmaster",
      "budget": 3860000,
      "revenue": 64076736,
      "vote_average": 6.3,
      "popularity": 19.947265,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Water for Elephants",
      "budget": 38000000,
      "revenue": 114156230,
      "vote_average": 6.7,
      "popularity": 16.801218,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Hurricane",
      "budget": 50000000,
      "revenue": 73956241,
      "vote_average": 7.2,
      "popularity": 20.825781,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Enough",
      "budget": 38000000,
      "revenue": 51801187,
      "vote_average": 6.2,
      "popularity": 11.500783,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Paul Blart: Mall Cop 2",
      "budget": 38000000,
      "revenue": 107597242,
      "vote_average": 5.0,
      "popularity": 41.258487,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Angel Eyes",
      "budget": 53000000,
      "revenue": 29700000,
      "vote_average": 5.6,
      "popularity": 6.454634,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "The Ninth Gate",
      "budget": 38000000,
      "revenue": 58401898,
      "vote_average": 6.3,
      "popularity": 30.359164,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "Extreme Measures",
      "budget": 38000000,
      "revenue": 17380126,
      "vote_average": 5.7,
      "popularity": 3.426555,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Rock Star",
      "budget": 57000000,
      "revenue": 16991902,
      "vote_average": 6.0,
      "popularity": 11.60815,
      "genre": "Music",
      "year": 2001.0
    },
    {
      "title": "Precious",
      "budget": 10000000,
      "revenue": 47536959,
      "vote_average": 6.9,
      "popularity": 18.664624,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "White Squall",
      "budget": 38000000,
      "revenue": 10300000,
      "vote_average": 6.3,
      "popularity": 10.047579,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "The Thing",
      "budget": 15000000,
      "revenue": 19629760,
      "vote_average": 7.8,
      "popularity": 52.731379,
      "genre": "Horror",
      "year": 1982.0
    },
    {
      "title": "Riddick",
      "budget": 38000000,
      "revenue": 98337295,
      "vote_average": 6.2,
      "popularity": 46.630062,
      "genre": "Science Fiction",
      "year": 2013.0
    },
    {
      "title": "Switchback",
      "budget": 37000000,
      "revenue": 6482195,
      "vote_average": 5.8,
      "popularity": 4.131546,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "City of Ember",
      "budget": 55000000,
      "revenue": 17869048,
      "vote_average": 6.2,
      "popularity": 23.465539,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "The Master",
      "budget": 32000000,
      "revenue": 28258060,
      "vote_average": 7.0,
      "popularity": 25.682509,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Virgin Territory",
      "budget": 38000000,
      "revenue": 5410749,
      "vote_average": 4.3,
      "popularity": 6.760922,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "The Express",
      "budget": 40000000,
      "revenue": 9793496,
      "vote_average": 7.1,
      "popularity": 3.87823,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The 5th Wave",
      "budget": 38000000,
      "revenue": 109906372,
      "vote_average": 5.6,
      "popularity": 57.889964,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "Creed",
      "budget": 37000000,
      "revenue": 173567581,
      "vote_average": 7.3,
      "popularity": 57.773583,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Town",
      "budget": 37000000,
      "revenue": 154026136,
      "vote_average": 7.0,
      "popularity": 24.218358,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "What to Expect When You're Expecting",
      "budget": 40000000,
      "revenue": 79700000,
      "vote_average": 5.8,
      "popularity": 27.009723,
      "genre": "Romance",
      "year": 2012.0
    },
    {
      "title": "Burn After Reading",
      "budget": 37000000,
      "revenue": 163720069,
      "vote_average": 6.5,
      "popularity": 31.941347,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Nim's Island",
      "budget": 37000000,
      "revenue": 100076342,
      "vote_average": 5.6,
      "popularity": 14.353279,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Rush",
      "budget": 38000000,
      "revenue": 90247624,
      "vote_average": 7.7,
      "popularity": 33.003828,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Magnolia",
      "budget": 37000000,
      "revenue": 48451803,
      "vote_average": 7.5,
      "popularity": 30.993736,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Cop Out",
      "budget": 30000000,
      "revenue": 55583804,
      "vote_average": 5.3,
      "popularity": 25.825771,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "How to Be Single",
      "budget": 38000000,
      "revenue": 112343513,
      "vote_average": 5.9,
      "popularity": 46.078371,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Dolphin Tale",
      "budget": 37000000,
      "revenue": 95404397,
      "vote_average": 6.7,
      "popularity": 6.63839,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Twilight",
      "budget": 37000000,
      "revenue": 392616625,
      "vote_average": 5.8,
      "popularity": 127.084938,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "John Q",
      "budget": 36000000,
      "revenue": 102244770,
      "vote_average": 7.0,
      "popularity": 27.465433,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Blue Streak",
      "budget": 65000000,
      "revenue": 117758500,
      "vote_average": 6.1,
      "popularity": 16.865782,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "We're the Millers",
      "budget": 37000000,
      "revenue": 269994119,
      "vote_average": 6.8,
      "popularity": 100.348805,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "The Inhabited Island",
      "budget": 36500000,
      "revenue": 21834845,
      "vote_average": 5.3,
      "popularity": 2.785832,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Breakdown",
      "budget": 36000000,
      "revenue": 50159144,
      "vote_average": 6.6,
      "popularity": 9.176339,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Never Say Never Again",
      "budget": 36000000,
      "revenue": 160000000,
      "vote_average": 5.8,
      "popularity": 23.380757,
      "genre": "Adventure",
      "year": 1983.0
    },
    {
      "title": "Hot Tub Time Machine",
      "budget": 36000000,
      "revenue": 64572262,
      "vote_average": 6.0,
      "popularity": 33.926473,
      "genre": "Science Fiction",
      "year": 2010.0
    },
    {
      "title": "Dolphin Tale 2",
      "budget": 36000000,
      "revenue": 52424533,
      "vote_average": 6.7,
      "popularity": 6.967857,
      "genre": "Family",
      "year": 2014.0
    },
    {
      "title": "Reindeer Games",
      "budget": 42000000,
      "revenue": 32168970,
      "vote_average": 5.4,
      "popularity": 11.470135,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "A Man Apart",
      "budget": 36000000,
      "revenue": 44350926,
      "vote_average": 5.8,
      "popularity": 19.854932,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Aloha",
      "budget": 37000000,
      "revenue": 26250020,
      "vote_average": 5.2,
      "popularity": 29.652536,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Rite",
      "budget": 37000000,
      "revenue": 96047633,
      "vote_average": 5.8,
      "popularity": 11.492474,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Gattaca",
      "budget": 36000000,
      "revenue": 12532777,
      "vote_average": 7.5,
      "popularity": 70.398356,
      "genre": "Thriller",
      "year": 1997.0
    },
    {
      "title": "Isn't She Great",
      "budget": 36000000,
      "revenue": 3003296,
      "vote_average": 4.6,
      "popularity": 1.068453,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Space Chimps",
      "budget": 37000000,
      "revenue": 63800345,
      "vote_average": 5.2,
      "popularity": 6.293217,
      "genre": "Animation",
      "year": 2008.0
    },
    {
      "title": "The Hangover",
      "budget": 35000000,
      "revenue": 459270619,
      "vote_average": 7.2,
      "popularity": 82.21166,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Ip Man 3",
      "budget": 36000000,
      "revenue": 156844753,
      "vote_average": 6.5,
      "popularity": 19.167377,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Austin Powers: The Spy Who Shagged Me",
      "budget": 33000000,
      "revenue": 310940086,
      "vote_average": 6.2,
      "popularity": 18.316151,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "Batman",
      "budget": 35000000,
      "revenue": 411348924,
      "vote_average": 7.0,
      "popularity": 44.104469,
      "genre": "Fantasy",
      "year": 1989.0
    },
    {
      "title": "Lethal Weapon 3",
      "budget": 35000000,
      "revenue": 321731527,
      "vote_average": 6.4,
      "popularity": 36.172182,
      "genre": "Adventure",
      "year": 1992.0
    },
    {
      "title": "The Blind Side",
      "budget": 29000000,
      "revenue": 309208309,
      "vote_average": 7.2,
      "popularity": 25.767395,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Spy Kids",
      "budget": 35000000,
      "revenue": 147934180,
      "vote_average": 5.5,
      "popularity": 21.543389,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Horrible Bosses",
      "budget": 35000000,
      "revenue": 117000000,
      "vote_average": 6.5,
      "popularity": 50.309843,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "True Grit",
      "budget": 38000000,
      "revenue": 252276927,
      "vote_average": 7.2,
      "popularity": 49.292384,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Devil Wears Prada",
      "budget": 35000000,
      "revenue": 326551094,
      "vote_average": 7.0,
      "popularity": 83.893257,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Star Trek: The Motion Picture",
      "budget": 35000000,
      "revenue": 139000000,
      "vote_average": 6.2,
      "popularity": 24.616634,
      "genre": "Science Fiction",
      "year": 1979.0
    },
    {
      "title": "Identity Thief",
      "budget": 35000000,
      "revenue": 173965010,
      "vote_average": 5.6,
      "popularity": 34.005726,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Cape Fear",
      "budget": 35000000,
      "revenue": 182300000,
      "vote_average": 7.0,
      "popularity": 27.714043,
      "genre": "Crime",
      "year": 1991.0
    },
    {
      "title": "21",
      "budget": 35000000,
      "revenue": 69823199,
      "vote_average": 6.5,
      "popularity": 45.149948,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Trainwreck",
      "budget": 35000000,
      "revenue": 140795793,
      "vote_average": 5.9,
      "popularity": 72.774941,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Guess Who",
      "budget": 35000000,
      "revenue": 68915888,
      "vote_average": 5.5,
      "popularity": 3.74263,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "The English Patient",
      "budget": 27000000,
      "revenue": 231976425,
      "vote_average": 7.0,
      "popularity": 29.381878,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "L.A. Confidential",
      "budget": 35000000,
      "revenue": 126216940,
      "vote_average": 7.7,
      "popularity": 24.860326,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "Sky High",
      "budget": 35000000,
      "revenue": 86369815,
      "vote_average": 5.8,
      "popularity": 11.041659,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Species",
      "budget": 35000000,
      "revenue": 113374103,
      "vote_average": 5.5,
      "popularity": 23.607071,
      "genre": "Science Fiction",
      "year": 1995.0
    },
    {
      "title": "A Nightmare on Elm Street",
      "budget": 1800000,
      "revenue": 25504513,
      "vote_average": 7.2,
      "popularity": 38.204158,
      "genre": "Horror",
      "year": 1984.0
    },
    {
      "title": "The Cell",
      "budget": 33000000,
      "revenue": 104155843,
      "vote_average": 6.0,
      "popularity": 25.413955,
      "genre": "Horror",
      "year": 2000.0
    },
    {
      "title": "Secretariat",
      "budget": 35000000,
      "revenue": 60251371,
      "vote_average": 6.8,
      "popularity": 9.525037,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "TMNT",
      "budget": 34000000,
      "revenue": 95608995,
      "vote_average": 6.0,
      "popularity": 18.39217,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Radio",
      "budget": 32000000,
      "revenue": 52277485,
      "vote_average": 6.8,
      "popularity": 9.254647,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Friends with Benefits",
      "budget": 35000000,
      "revenue": 150483765,
      "vote_average": 6.5,
      "popularity": 40.526587,
      "genre": "Romance",
      "year": 2011.0
    },
    {
      "title": "Neighbors 2: Sorority Rising",
      "budget": 35000000,
      "revenue": 108758521,
      "vote_average": 5.6,
      "popularity": 50.179171,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Saving Mr. Banks",
      "budget": 35000000,
      "revenue": 112544580,
      "vote_average": 7.3,
      "popularity": 31.957947,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Malcolm X",
      "budget": 34000000,
      "revenue": 48169908,
      "vote_average": 7.2,
      "popularity": 19.822791,
      "genre": "Drama",
      "year": 1992.0
    },
    {
      "title": "This Is 40",
      "budget": 35000000,
      "revenue": 88058786,
      "vote_average": 5.6,
      "popularity": 38.429648,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Old Dogs",
      "budget": 35000000,
      "revenue": 92219310,
      "vote_average": 5.2,
      "popularity": 13.707843,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Underworld: Rise of the Lycans",
      "budget": 35000000,
      "revenue": 91353501,
      "vote_average": 6.2,
      "popularity": 51.927471,
      "genre": "Fantasy",
      "year": 2009.0
    },
    {
      "title": "License to Wed",
      "budget": 35000000,
      "revenue": 69307224,
      "vote_average": 5.2,
      "popularity": 14.503568,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Must Love Dogs",
      "budget": 30000000,
      "revenue": 58405313,
      "vote_average": 5.8,
      "popularity": 11.120167,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Donnie Brasco",
      "budget": 35000000,
      "revenue": 41954997,
      "vote_average": 7.4,
      "popularity": 40.370442,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "Resident Evil",
      "budget": 33000000,
      "revenue": 102984862,
      "vote_average": 6.4,
      "popularity": 40.715623,
      "genre": "Horror",
      "year": 2002.0
    },
    {
      "title": "Poltergeist",
      "budget": 10700000,
      "revenue": 122200000,
      "vote_average": 7.0,
      "popularity": 36.230204,
      "genre": "Horror",
      "year": 1982.0
    },
    {
      "title": "Max Payne",
      "budget": 35000000,
      "revenue": 85416905,
      "vote_average": 5.2,
      "popularity": 25.903237,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "In Time",
      "budget": 40000000,
      "revenue": 173930596,
      "vote_average": 6.7,
      "popularity": 60.231382,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The Back-Up Plan",
      "budget": 35000000,
      "revenue": 77477008,
      "vote_average": 5.7,
      "popularity": 18.38292,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Something Borrowed",
      "budget": 35000000,
      "revenue": 59901913,
      "vote_average": 5.9,
      "popularity": 14.029012,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "The Bad News Bears",
      "budget": 35000000,
      "revenue": 35323292,
      "vote_average": 6.9,
      "popularity": 6.889633,
      "genre": "Comedy",
      "year": 1976.0
    },
    {
      "title": "Street Fighter",
      "budget": 35000000,
      "revenue": 99423521,
      "vote_average": 4.1,
      "popularity": 19.286099,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "The Pianist",
      "budget": 35000000,
      "revenue": 120072577,
      "vote_average": 8.0,
      "popularity": 50.587541,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "House of Wax",
      "budget": 40000000,
      "revenue": 68766121,
      "vote_average": 5.5,
      "popularity": 17.157738,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Closer",
      "budget": 27000000,
      "revenue": 115505027,
      "vote_average": 6.7,
      "popularity": 22.636908,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "J. Edgar",
      "budget": 35000000,
      "revenue": 84606030,
      "vote_average": 6.0,
      "popularity": 28.069419,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Mirrors",
      "budget": 35000000,
      "revenue": 72436439,
      "vote_average": 6.0,
      "popularity": 19.774543,
      "genre": "Horror",
      "year": 2008.0
    },
    {
      "title": "Queen of the Damned",
      "budget": 35000000,
      "revenue": 45479110,
      "vote_average": 5.4,
      "popularity": 11.644243,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Predator 2",
      "budget": 35000000,
      "revenue": 57120318,
      "vote_average": 5.9,
      "popularity": 27.934978,
      "genre": "Science Fiction",
      "year": 1990.0
    },
    {
      "title": "Untraceable",
      "budget": 35000000,
      "revenue": 32483410,
      "vote_average": 5.9,
      "popularity": 12.677505,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Blast from the Past",
      "budget": 35000000,
      "revenue": 40263020,
      "vote_average": 6.3,
      "popularity": 8.737058,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Flash Gordon",
      "budget": 35000000,
      "revenue": 27107960,
      "vote_average": 6.1,
      "popularity": 12.343507,
      "genre": "Science Fiction",
      "year": 1980.0
    },
    {
      "title": "Jersey Girl",
      "budget": 35000000,
      "revenue": 36098382,
      "vote_average": 5.8,
      "popularity": 14.699342,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Alex Cross",
      "budget": 45000000,
      "revenue": 30353232,
      "vote_average": 5.1,
      "popularity": 14.513243,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Midnight in the Garden of Good and Evil",
      "budget": 35000000,
      "revenue": 25105255,
      "vote_average": 6.3,
      "popularity": 5.525544,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "Heist",
      "budget": 8900000,
      "revenue": 4100000,
      "vote_average": 5.6,
      "popularity": 15.079993,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Nanny McPhee and the Big Bang",
      "budget": 35000000,
      "revenue": 93246388,
      "vote_average": 6.0,
      "popularity": 23.835055,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The X Files: I Want to Believe",
      "budget": 30000000,
      "revenue": 68369434,
      "vote_average": 5.5,
      "popularity": 25.454549,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Ella Enchanted",
      "budget": 31000000,
      "revenue": 27388767,
      "vote_average": 5.9,
      "popularity": 22.71592,
      "genre": "Family",
      "year": 2004.0
    },
    {
      "title": "Concussion",
      "budget": 35000000,
      "revenue": 50363790,
      "vote_average": 7.0,
      "popularity": 35.120736,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Abduction",
      "budget": 35000000,
      "revenue": 82087155,
      "vote_average": 5.6,
      "popularity": 19.893646,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "Valiant",
      "budget": 35000000,
      "revenue": 19478106,
      "vote_average": 5.2,
      "popularity": 14.051852,
      "genre": "Animation",
      "year": 2005.0
    },
    {
      "title": "Superhero Movie",
      "budget": 35000000,
      "revenue": 25871834,
      "vote_average": 4.9,
      "popularity": 19.088655,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Broken City",
      "budget": 56000000,
      "revenue": 19701164,
      "vote_average": 5.7,
      "popularity": 29.490057,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Cursed",
      "budget": 35000000,
      "revenue": 19294901,
      "vote_average": 5.1,
      "popularity": 11.195593,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Premium Rush",
      "budget": 35000000,
      "revenue": 31083599,
      "vote_average": 6.2,
      "popularity": 17.709888,
      "genre": "Crime",
      "year": 2012.0
    },
    {
      "title": "Hot Pursuit",
      "budget": 35000000,
      "revenue": 51680201,
      "vote_average": 5.4,
      "popularity": 18.262017,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "The Four Feathers",
      "budget": 35000000,
      "revenue": 29882645,
      "vote_average": 6.5,
      "popularity": 10.10364,
      "genre": "War",
      "year": 2002.0
    },
    {
      "title": "Parker",
      "budget": 35000000,
      "revenue": 46216641,
      "vote_average": 5.7,
      "popularity": 28.670477,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Wimbledon",
      "budget": 31000000,
      "revenue": 41512007,
      "vote_average": 6.0,
      "popularity": 16.736734,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Furry Vengeance",
      "budget": 35000000,
      "revenue": 39340177,
      "vote_average": 4.6,
      "popularity": 13.668633,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Krull",
      "budget": 27000000,
      "revenue": 16519460,
      "vote_average": 5.8,
      "popularity": 9.904881,
      "genre": "Fantasy",
      "year": 1983.0
    },
    {
      "title": "Lions for Lambs",
      "budget": 35000000,
      "revenue": 63215872,
      "vote_average": 6.0,
      "popularity": 9.789027,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Walk Hard: The Dewey Cox Story",
      "budget": 35000000,
      "revenue": 18317151,
      "vote_average": 6.6,
      "popularity": 10.73522,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "American Outlaws",
      "budget": 35000000,
      "revenue": 13678913,
      "vote_average": 5.7,
      "popularity": 6.727949,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The Young Victoria",
      "budget": 35000000,
      "revenue": 27409889,
      "vote_average": 7.0,
      "popularity": 16.343317,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Whiteout",
      "budget": 40000000,
      "revenue": 12206028,
      "vote_average": 5.3,
      "popularity": 14.818718,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "The Tree of Life",
      "budget": 32000000,
      "revenue": 54674226,
      "vote_average": 6.5,
      "popularity": 43.862456,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Sabotage",
      "budget": 35000000,
      "revenue": 17508518,
      "vote_average": 5.5,
      "popularity": 27.903999,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "The Order",
      "budget": 35000000,
      "revenue": 11560806,
      "vote_average": 4.8,
      "popularity": 3.746806,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Punisher: War Zone",
      "budget": 20500000,
      "revenue": 10089373,
      "vote_average": 5.6,
      "popularity": 17.112498,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Zoom",
      "budget": 35000000,
      "revenue": 12506188,
      "vote_average": 4.9,
      "popularity": 10.304172,
      "genre": "Family",
      "year": 2006.0
    },
    {
      "title": "The Walk",
      "budget": 35000000,
      "revenue": 61181942,
      "vote_average": 6.9,
      "popularity": 37.335721,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "A Good Year",
      "budget": 35000000,
      "revenue": 42064105,
      "vote_average": 6.5,
      "popularity": 16.782471,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Radio Flyer",
      "budget": 35000000,
      "revenue": 4651977,
      "vote_average": 6.6,
      "popularity": 3.503408,
      "genre": "Drama",
      "year": 1992.0
    },
    {
      "title": "Femme Fatale",
      "budget": 35000000,
      "revenue": 16838910,
      "vote_average": 6.2,
      "popularity": 9.07278,
      "genre": "Thriller",
      "year": 2002.0
    },
    {
      "title": "The Horseman on the Roof",
      "budget": 35000000,
      "revenue": 15000000,
      "vote_average": 6.7,
      "popularity": 2.877488,
      "genre": "War",
      "year": 1995.0
    },
    {
      "title": "Ride with the Devil",
      "budget": 38000000,
      "revenue": 635096,
      "vote_average": 6.6,
      "popularity": 5.516207,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Bandidas",
      "budget": 35000000,
      "revenue": 10496317,
      "vote_average": 5.8,
      "popularity": 20.27704,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Maze Runner",
      "budget": 34000000,
      "revenue": 348319861,
      "vote_average": 7.0,
      "popularity": 131.815575,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Unfinished Business",
      "budget": 35000000,
      "revenue": 14431253,
      "vote_average": 5.0,
      "popularity": 16.832312,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "The Age of Innocence",
      "budget": 34000000,
      "revenue": 32255440,
      "vote_average": 7.0,
      "popularity": 9.133747,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "The Fountain",
      "budget": 35000000,
      "revenue": 15304890,
      "vote_average": 6.8,
      "popularity": 24.606012,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Chill Factor",
      "budget": 70000000,
      "revenue": 11263966,
      "vote_average": 5.3,
      "popularity": 3.276912,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Stolen",
      "budget": 35000000,
      "revenue": 2106557,
      "vote_average": 5.1,
      "popularity": 16.830184,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Ponyo",
      "budget": 41677699,
      "revenue": 187479518,
      "vote_average": 7.5,
      "popularity": 39.58676,
      "genre": "Animation",
      "year": 2008.0
    },
    {
      "title": "The Longest Ride",
      "budget": 34000000,
      "revenue": 63013281,
      "vote_average": 7.3,
      "popularity": 41.946523,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Astronaut's Wife",
      "budget": 75000000,
      "revenue": 19598588,
      "vote_average": 5.4,
      "popularity": 20.697556,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Mandela: Long Walk to Freedom",
      "budget": 35000000,
      "revenue": 27330000,
      "vote_average": 6.5,
      "popularity": 15.50957,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Reds",
      "budget": 32000000,
      "revenue": 40382659,
      "vote_average": 7.1,
      "popularity": 4.602185,
      "genre": "Drama",
      "year": 1981.0
    },
    {
      "title": "A Few Good Men",
      "budget": 40000000,
      "revenue": 243240178,
      "vote_average": 7.1,
      "popularity": 40.379966,
      "genre": "Drama",
      "year": 1992.0
    },
    {
      "title": "Exit Wounds",
      "budget": 50000000,
      "revenue": 79958599,
      "vote_average": 5.3,
      "popularity": 12.601306,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Big Momma's House",
      "budget": 30000000,
      "revenue": 173959438,
      "vote_average": 5.6,
      "popularity": 24.389194,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "The Darkest Hour",
      "budget": 30000000,
      "revenue": 64626786,
      "vote_average": 4.8,
      "popularity": 23.328823,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Step Up Revolution",
      "budget": 33000000,
      "revenue": 140470746,
      "vote_average": 6.7,
      "popularity": 29.775441,
      "genre": "Music",
      "year": 2012.0
    },
    {
      "title": "Snakes on a Plane",
      "budget": 33000000,
      "revenue": 62022014,
      "vote_average": 5.1,
      "popularity": 19.642328,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Punisher",
      "budget": 33000000,
      "revenue": 54700105,
      "vote_average": 6.1,
      "popularity": 35.099611,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Goal!: The Dream Begins",
      "budget": 30000000,
      "revenue": 27610873,
      "vote_average": 6.6,
      "popularity": 16.541791,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Safe",
      "budget": 30000000,
      "revenue": 40346186,
      "vote_average": 6.3,
      "popularity": 31.92695,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Return of the Jedi",
      "budget": 32350000,
      "revenue": 572700000,
      "vote_average": 7.9,
      "popularity": 46.509071,
      "genre": "Adventure",
      "year": 1983.0
    },
    {
      "title": "Doomsday",
      "budget": 30000000,
      "revenue": 22211426,
      "vote_average": 5.8,
      "popularity": 21.538222,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Reader",
      "budget": 32000000,
      "revenue": 113019290,
      "vote_average": 7.2,
      "popularity": 33.923786,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Wanderlust",
      "budget": 35000000,
      "revenue": 24159934,
      "vote_average": 5.3,
      "popularity": 20.908494,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Elf",
      "budget": 32000000,
      "revenue": 173398518,
      "vote_average": 6.4,
      "popularity": 16.901954,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Phenomenon",
      "budget": 32000000,
      "revenue": 152036382,
      "vote_average": 6.2,
      "popularity": 15.039407,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Nacho Libre",
      "budget": 32000000,
      "revenue": 80197993,
      "vote_average": 5.6,
      "popularity": 14.642055,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Bridesmaids",
      "budget": 32500000,
      "revenue": 288383523,
      "vote_average": 6.5,
      "popularity": 17.107065,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "This Is the End",
      "budget": 32000000,
      "revenue": 126041322,
      "vote_average": 6.3,
      "popularity": 38.21708,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Stigmata",
      "budget": 29000000,
      "revenue": 50041732,
      "vote_average": 6.0,
      "popularity": 14.993169,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "Men of Honor",
      "budget": 32000000,
      "revenue": 48814909,
      "vote_average": 7.0,
      "popularity": 24.147269,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Takers",
      "budget": 32000000,
      "revenue": 69055695,
      "vote_average": 6.0,
      "popularity": 18.47242,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "The Big Wedding",
      "budget": 35000000,
      "revenue": 21819348,
      "vote_average": 5.7,
      "popularity": 18.84332,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Big Mommas: Like Father, Like Son",
      "budget": 32000000,
      "revenue": 83615414,
      "vote_average": 5.3,
      "popularity": 15.901137,
      "genre": "Crime",
      "year": 2011.0
    },
    {
      "title": "Source Code",
      "budget": 32000000,
      "revenue": 147332697,
      "vote_average": 7.1,
      "popularity": 59.19888,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "Alive",
      "budget": 32000000,
      "revenue": 36733909,
      "vote_average": 6.7,
      "popularity": 14.48851,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "The Number 23",
      "budget": 30000000,
      "revenue": 77566815,
      "vote_average": 6.3,
      "popularity": 23.197408,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "The Young and Prodigious T.S. Spivet",
      "budget": 33000000,
      "revenue": 9494789,
      "vote_average": 6.7,
      "popularity": 10.651202,
      "genre": "Adventure",
      "year": 2013.0
    },
    {
      "title": "1941",
      "budget": 35000000,
      "revenue": 31755742,
      "vote_average": 5.6,
      "popularity": 10.032626,
      "genre": "Action",
      "year": 1979.0
    },
    {
      "title": "A History of Violence",
      "budget": 32000000,
      "revenue": 60740827,
      "vote_average": 6.9,
      "popularity": 34.628738,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Transporter 2",
      "budget": 32000000,
      "revenue": 85167639,
      "vote_average": 6.2,
      "popularity": 47.5612,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "The Quick and the Dead",
      "budget": 32000000,
      "revenue": 18552460,
      "vote_average": 6.3,
      "popularity": 16.473355,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Laws of Attraction",
      "budget": 28000000,
      "revenue": 30016165,
      "vote_average": 5.6,
      "popularity": 6.201404,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Repo Men",
      "budget": 32000000,
      "revenue": 18409891,
      "vote_average": 6.2,
      "popularity": 25.799697,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Dragon Wars: D-War",
      "budget": 70000000,
      "revenue": 53587404,
      "vote_average": 4.0,
      "popularity": 4.822033,
      "genre": "Fantasy",
      "year": 2007.0
    },
    {
      "title": "The Incredible Burt Wonderstone",
      "budget": 30000000,
      "revenue": 27437881,
      "vote_average": 5.3,
      "popularity": 26.9385,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Cats Don't Dance",
      "budget": 32000000,
      "revenue": 3566637,
      "vote_average": 7.1,
      "popularity": 4.098444,
      "genre": "Animation",
      "year": 1997.0
    },
    {
      "title": "The Good German",
      "budget": 32000000,
      "revenue": 5914908,
      "vote_average": 5.9,
      "popularity": 5.347936,
      "genre": "War",
      "year": 2006.0
    },
    {
      "title": "Apocalypse Now",
      "budget": 31500000,
      "revenue": 89460381,
      "vote_average": 8.0,
      "popularity": 49.973462,
      "genre": "Drama",
      "year": 1979.0
    },
    {
      "title": "Going the Distance",
      "budget": 32000000,
      "revenue": 42045846,
      "vote_average": 6.0,
      "popularity": 13.611544,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Criminal",
      "budget": 31500000,
      "revenue": 14708696,
      "vote_average": 5.7,
      "popularity": 27.891012,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Out of Africa",
      "budget": 31000000,
      "revenue": 128499205,
      "vote_average": 7.0,
      "popularity": 13.864975,
      "genre": "Drama",
      "year": 1985.0
    },
    {
      "title": "Flight",
      "budget": 31000000,
      "revenue": 161772375,
      "vote_average": 6.5,
      "popularity": 42.213765,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Moonraker",
      "budget": 34000000,
      "revenue": 210308099,
      "vote_average": 5.9,
      "popularity": 29.887404,
      "genre": "Action",
      "year": 1979.0
    },
    {
      "title": "The Grand Budapest Hotel",
      "budget": 30000000,
      "revenue": 174600318,
      "vote_average": 8.0,
      "popularity": 74.417456,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Hearts in Atlantis",
      "budget": 31000000,
      "revenue": 24185781,
      "vote_average": 6.4,
      "popularity": 7.06762,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Arachnophobia",
      "budget": 31000000,
      "revenue": 53208180,
      "vote_average": 6.2,
      "popularity": 15.895661,
      "genre": "Comedy",
      "year": 1990.0
    },
    {
      "title": "Frequency",
      "budget": 31000000,
      "revenue": 68106245,
      "vote_average": 7.0,
      "popularity": 19.258041,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "Vacation",
      "budget": 31000000,
      "revenue": 104384188,
      "vote_average": 6.2,
      "popularity": 47.753598,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Get Shorty",
      "budget": 30250000,
      "revenue": 115101622,
      "vote_average": 6.4,
      "popularity": 15.585138,
      "genre": "Comedy",
      "year": 1995.0
    },
    {
      "title": "Chicago",
      "budget": 45000000,
      "revenue": 306776732,
      "vote_average": 6.9,
      "popularity": 32.217425,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Big Daddy",
      "budget": 34200000,
      "revenue": 234801895,
      "vote_average": 6.1,
      "popularity": 34.86859,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "American Pie 2",
      "budget": 30000000,
      "revenue": 287553595,
      "vote_average": 6.0,
      "popularity": 36.432598,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Toy Story",
      "budget": 30000000,
      "revenue": 373554033,
      "vote_average": 7.7,
      "popularity": 73.640445,
      "genre": "Animation",
      "year": 1995.0
    },
    {
      "title": "Speed",
      "budget": 30000000,
      "revenue": 350448145,
      "vote_average": 6.8,
      "popularity": 49.526736,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "The Vow",
      "budget": 30000000,
      "revenue": 196114570,
      "vote_average": 7.0,
      "popularity": 26.780961,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Extraordinary Measures",
      "budget": 31000000,
      "revenue": 15134293,
      "vote_average": 6.0,
      "popularity": 6.487344,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Remember the Titans",
      "budget": 30000000,
      "revenue": 136706683,
      "vote_average": 7.4,
      "popularity": 25.996219,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "The Hunt for Red October",
      "budget": 30000000,
      "revenue": 199200000,
      "vote_average": 7.2,
      "popularity": 46.212155,
      "genre": "Action",
      "year": 1990.0
    },
    {
      "title": "The Butler",
      "budget": 25000000,
      "revenue": 115922175,
      "vote_average": 7.2,
      "popularity": 32.105328,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "DodgeBall: A True Underdog Story",
      "budget": 20000000,
      "revenue": 167722310,
      "vote_average": 6.2,
      "popularity": 41.156217,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Addams Family",
      "budget": 30000000,
      "revenue": 191502426,
      "vote_average": 6.7,
      "popularity": 37.179547,
      "genre": "Horror",
      "year": 1991.0
    },
    {
      "title": "Ace Ventura: When Nature Calls",
      "budget": 30000000,
      "revenue": 212385533,
      "vote_average": 6.1,
      "popularity": 34.391792,
      "genre": "Crime",
      "year": 1995.0
    },
    {
      "title": "The Princess Diaries",
      "budget": 37000000,
      "revenue": 165335153,
      "vote_average": 6.5,
      "popularity": 40.176265,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The First Wives Club",
      "budget": 26000000,
      "revenue": 116400000,
      "vote_average": 6.5,
      "popularity": 10.704596,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Se7en",
      "budget": 33000000,
      "revenue": 327311859,
      "vote_average": 8.1,
      "popularity": 79.579532,
      "genre": "Crime",
      "year": 1995.0
    },
    {
      "title": "District 9",
      "budget": 30000000,
      "revenue": 210819611,
      "vote_average": 7.3,
      "popularity": 63.13678,
      "genre": "Science Fiction",
      "year": 2009.0
    },
    {
      "title": "The SpongeBob SquarePants Movie",
      "budget": 30000000,
      "revenue": 140161792,
      "vote_average": 6.7,
      "popularity": 27.870755,
      "genre": "Animation",
      "year": 2004.0
    },
    {
      "title": "Mystic River",
      "budget": 25000000,
      "revenue": 156822020,
      "vote_average": 7.6,
      "popularity": 31.242999,
      "genre": "Thriller",
      "year": 2003.0
    },
    {
      "title": "Million Dollar Baby",
      "budget": 30000000,
      "revenue": 216763646,
      "vote_average": 7.7,
      "popularity": 70.456012,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Analyze This",
      "budget": 80000000,
      "revenue": 176885658,
      "vote_average": 6.4,
      "popularity": 29.415229,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Notebook",
      "budget": 29000000,
      "revenue": 115603229,
      "vote_average": 7.7,
      "popularity": 55.109138,
      "genre": "Romance",
      "year": 2004.0
    },
    {
      "title": "27 Dresses",
      "budget": 30000000,
      "revenue": 160259319,
      "vote_average": 6.1,
      "popularity": 30.695228,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Hannah Montana: The Movie",
      "budget": 35000000,
      "revenue": 155545279,
      "vote_average": 6.0,
      "popularity": 13.788422,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Prince of Tides",
      "budget": 30000000,
      "revenue": 74787599,
      "vote_average": 5.9,
      "popularity": 3.845231,
      "genre": "Drama",
      "year": 1991.0
    },
    {
      "title": "Legends of the Fall",
      "budget": 30000000,
      "revenue": 160638883,
      "vote_average": 7.2,
      "popularity": 26.952727,
      "genre": "Adventure",
      "year": 1994.0
    },
    {
      "title": "Up in the Air",
      "budget": 25000000,
      "revenue": 163670000,
      "vote_average": 6.7,
      "popularity": 33.704181,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "About Schmidt",
      "budget": 30000000,
      "revenue": 105834556,
      "vote_average": 6.7,
      "popularity": 19.925026,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Warm Bodies",
      "budget": 35000000,
      "revenue": 116980662,
      "vote_average": 6.4,
      "popularity": 43.742241,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "Looper",
      "budget": 30000000,
      "revenue": 47042000,
      "vote_average": 6.6,
      "popularity": 46.377628,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Babe",
      "budget": 30000000,
      "revenue": 254134910,
      "vote_average": 6.0,
      "popularity": 34.36645,
      "genre": "Fantasy",
      "year": 1995.0
    },
    {
      "title": "Hope Springs",
      "budget": 30000000,
      "revenue": 114281051,
      "vote_average": 5.8,
      "popularity": 12.967137,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Forgetting Sarah Marshall",
      "budget": 30000000,
      "revenue": 105173115,
      "vote_average": 6.4,
      "popularity": 50.670253,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Four Brothers",
      "budget": 45000000,
      "revenue": 92374674,
      "vote_average": 6.7,
      "popularity": 24.694551,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Baby Mama",
      "budget": 30000000,
      "revenue": 63833449,
      "vote_average": 5.8,
      "popularity": 11.409124,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Bride Wars",
      "budget": 30000000,
      "revenue": 114663461,
      "vote_average": 5.9,
      "popularity": 33.385429,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Without a Paddle",
      "budget": 19000000,
      "revenue": 69631118,
      "vote_average": 5.3,
      "popularity": 8.584398,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "13 Going on 30",
      "budget": 37000000,
      "revenue": 96455697,
      "vote_average": 6.3,
      "popularity": 41.569541,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Midnight in Paris",
      "budget": 30000000,
      "revenue": 151119219,
      "vote_average": 7.4,
      "popularity": 43.753585,
      "genre": "Fantasy",
      "year": 2011.0
    },
    {
      "title": "Blow",
      "budget": 53000000,
      "revenue": 83282296,
      "vote_average": 7.4,
      "popularity": 28.350529,
      "genre": "Crime",
      "year": 2001.0
    },
    {
      "title": "Message in a Bottle",
      "budget": 80000000,
      "revenue": 118880016,
      "vote_average": 5.8,
      "popularity": 10.81051,
      "genre": "Romance",
      "year": 1999.0
    },
    {
      "title": "Star Trek V: The Final Frontier",
      "budget": 30000000,
      "revenue": 70200000,
      "vote_average": 5.6,
      "popularity": 19.578249,
      "genre": "Science Fiction",
      "year": 1989.0
    },
    {
      "title": "The Naked Gun 33\u2153: The Final Insult",
      "budget": 30000000,
      "revenue": 51132598,
      "vote_average": 6.3,
      "popularity": 28.624038,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "A View to a Kill",
      "budget": 30000000,
      "revenue": 152427960,
      "vote_average": 6.0,
      "popularity": 27.230493,
      "genre": "Adventure",
      "year": 1985.0
    },
    {
      "title": "The Curse of the Were-Rabbit",
      "budget": 30000000,
      "revenue": 192452832,
      "vote_average": 6.8,
      "popularity": 30.380747,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "P.S. I Love You",
      "budget": 30000000,
      "revenue": 156835339,
      "vote_average": 6.9,
      "popularity": 29.489274,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Racing Stripes",
      "budget": 30000000,
      "revenue": 93772522,
      "vote_average": 5.1,
      "popularity": 8.058109,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Atonement",
      "budget": 30000000,
      "revenue": 129266061,
      "vote_average": 7.4,
      "popularity": 33.369305,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Black Rain",
      "budget": 30000000,
      "revenue": 45892212,
      "vote_average": 6.2,
      "popularity": 11.19602,
      "genre": "Action",
      "year": 1989.0
    },
    {
      "title": "The Three Stooges",
      "budget": 30000000,
      "revenue": 54819301,
      "vote_average": 4.9,
      "popularity": 14.585968,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Corpse Bride",
      "budget": 40000000,
      "revenue": 117195061,
      "vote_average": 7.2,
      "popularity": 43.571612,
      "genre": "Romance",
      "year": 2005.0
    },
    {
      "title": "Sicario",
      "budget": 30000000,
      "revenue": 84025816,
      "vote_average": 7.2,
      "popularity": 55.424027,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Southpaw",
      "budget": 30000000,
      "revenue": 91709827,
      "vote_average": 7.3,
      "popularity": 65.364452,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Drag Me to Hell",
      "budget": 30000000,
      "revenue": 90810892,
      "vote_average": 6.2,
      "popularity": 45.083509,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "The Age of Adaline",
      "budget": 25000000,
      "revenue": 65663276,
      "vote_average": 7.4,
      "popularity": 82.052056,
      "genre": "Fantasy",
      "year": 2015.0
    },
    {
      "title": "Step Up 3D",
      "budget": 30000000,
      "revenue": 159291809,
      "vote_average": 6.6,
      "popularity": 25.060342,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Blue Crush",
      "budget": 25000000,
      "revenue": 51842679,
      "vote_average": 5.6,
      "popularity": 11.42943,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Stranger Than Fiction",
      "budget": 30000000,
      "revenue": 53653224,
      "vote_average": 7.1,
      "popularity": 32.26789,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "30 Days of Night",
      "budget": 30000000,
      "revenue": 75505973,
      "vote_average": 6.2,
      "popularity": 33.394082,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "The Cabin in the Woods",
      "budget": 30000000,
      "revenue": 66486080,
      "vote_average": 6.5,
      "popularity": 73.987775,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "Meet the Spartans",
      "budget": 30000000,
      "revenue": 84646831,
      "vote_average": 3.7,
      "popularity": 10.608998,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Midnight Run",
      "budget": 30000000,
      "revenue": 38413606,
      "vote_average": 7.2,
      "popularity": 12.821329,
      "genre": "Adventure",
      "year": 1988.0
    },
    {
      "title": "The Running Man",
      "budget": 27000000,
      "revenue": 38122105,
      "vote_average": 6.4,
      "popularity": 30.131498,
      "genre": "Action",
      "year": 1987.0
    },
    {
      "title": "Little Shop of Horrors",
      "budget": 25000000,
      "revenue": 38748395,
      "vote_average": 6.6,
      "popularity": 12.113235,
      "genre": "Horror",
      "year": 1986.0
    },
    {
      "title": "Hanna",
      "budget": 30000000,
      "revenue": 63782078,
      "vote_average": 6.5,
      "popularity": 31.191975,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Mortal Kombat: Annihilation",
      "budget": 30000000,
      "revenue": 51376861,
      "vote_average": 3.8,
      "popularity": 11.916389,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Larry Crowne",
      "budget": 30000000,
      "revenue": 36160375,
      "vote_average": 5.7,
      "popularity": 20.355458,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Carrie",
      "budget": 30000000,
      "revenue": 82394288,
      "vote_average": 5.8,
      "popularity": 63.848541,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Take the Lead",
      "budget": 30000000,
      "revenue": 34742066,
      "vote_average": 6.6,
      "popularity": 8.999675,
      "genre": "Music",
      "year": 2006.0
    },
    {
      "title": "Gridiron Gang",
      "budget": 30000000,
      "revenue": 41480851,
      "vote_average": 6.5,
      "popularity": 9.278361,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "9",
      "budget": 30000000,
      "revenue": 48428063,
      "vote_average": 6.6,
      "popularity": 55.806402,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Side Effects",
      "budget": 30000000,
      "revenue": 63372757,
      "vote_average": 6.4,
      "popularity": 48.237797,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Winnie the Pooh",
      "budget": 30000000,
      "revenue": 14460000,
      "vote_average": 6.8,
      "popularity": 19.143721,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "Dumb and Dumberer: When Harry Met Lloyd",
      "budget": 19000000,
      "revenue": 39267515,
      "vote_average": 4.1,
      "popularity": 15.67747,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Bulworth",
      "budget": 30000000,
      "revenue": 29202884,
      "vote_average": 6.3,
      "popularity": 4.52363,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Virtuosity",
      "budget": 30000000,
      "revenue": 24048000,
      "vote_average": 5.4,
      "popularity": 5.301589,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Sanctum",
      "budget": 30000000,
      "revenue": 108609310,
      "vote_average": 5.8,
      "popularity": 20.063165,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Little Black Book",
      "budget": 35000000,
      "revenue": 22034832,
      "vote_average": 5.2,
      "popularity": 6.246199,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Five-Year Engagement",
      "budget": 30000000,
      "revenue": 53909751,
      "vote_average": 5.7,
      "popularity": 27.71063,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Mr. 3000",
      "budget": 30000000,
      "revenue": 21800302,
      "vote_average": 5.0,
      "popularity": 2.850896,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Next Three Days",
      "budget": 30000000,
      "revenue": 51148651,
      "vote_average": 6.9,
      "popularity": 34.421696,
      "genre": "Romance",
      "year": 2010.0
    },
    {
      "title": "Ultraviolet",
      "budget": 30000000,
      "revenue": 31070211,
      "vote_average": 4.8,
      "popularity": 15.89534,
      "genre": "Science Fiction",
      "year": 2006.0
    },
    {
      "title": "Assault on Precinct 13",
      "budget": 30000000,
      "revenue": 35294470,
      "vote_average": 6.0,
      "popularity": 18.706504,
      "genre": "Thriller",
      "year": 2005.0
    },
    {
      "title": "The Replacement Killers",
      "budget": 30000000,
      "revenue": 19204929,
      "vote_average": 6.0,
      "popularity": 9.607391,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Fled",
      "budget": 25000000,
      "revenue": 17193231,
      "vote_average": 5.2,
      "popularity": 2.77255,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Love & Other Drugs",
      "budget": 30000000,
      "revenue": 102820008,
      "vote_average": 6.6,
      "popularity": 20.236951,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "88 Minutes",
      "budget": 30000000,
      "revenue": 16930884,
      "vote_average": 5.7,
      "popularity": 16.883429,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "North Country",
      "budget": 35000000,
      "revenue": 25224242,
      "vote_average": 6.8,
      "popularity": 12.779201,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Whole Ten Yards",
      "budget": 40000000,
      "revenue": 26155781,
      "vote_average": 5.5,
      "popularity": 14.729386,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Howard the Duck",
      "budget": 37000000,
      "revenue": 37962774,
      "vote_average": 5.1,
      "popularity": 11.374306,
      "genre": "Comedy",
      "year": 1986.0
    },
    {
      "title": "Pride and Glory",
      "budget": 30000000,
      "revenue": 31148328,
      "vote_average": 6.3,
      "popularity": 10.703602,
      "genre": "Thriller",
      "year": 2008.0
    },
    {
      "title": "The Cave",
      "budget": 30000000,
      "revenue": 15007991,
      "vote_average": 5.1,
      "popularity": 10.756266,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Alex & Emma",
      "budget": 30000000,
      "revenue": 15368897,
      "vote_average": 5.0,
      "popularity": 4.352422,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Wicker Park",
      "budget": 30000000,
      "revenue": 13001257,
      "vote_average": 6.7,
      "popularity": 9.301562,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Fright Night",
      "budget": 17000000,
      "revenue": 24922237,
      "vote_average": 6.0,
      "popularity": 18.27083,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "The New World",
      "budget": 30000000,
      "revenue": 30536013,
      "vote_average": 6.4,
      "popularity": 19.106154,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Godsend",
      "budget": 25000000,
      "revenue": 30114487,
      "vote_average": 4.7,
      "popularity": 12.10235,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Hoodwinked Too! Hood VS. Evil",
      "budget": 30000000,
      "revenue": 13521829,
      "vote_average": 4.8,
      "popularity": 10.694417,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "An Unfinished Life",
      "budget": 30000000,
      "revenue": 18618284,
      "vote_average": 6.7,
      "popularity": 6.353971,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Imaginarium of Doctor Parnassus",
      "budget": 30000000,
      "revenue": 64352607,
      "vote_average": 6.3,
      "popularity": 37.181019,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Barney's Version",
      "budget": 30000000,
      "revenue": 8454301,
      "vote_average": 7.2,
      "popularity": 4.952735,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Runner Runner",
      "budget": 30000000,
      "revenue": 62616646,
      "vote_average": 5.5,
      "popularity": 22.975918,
      "genre": "Crime",
      "year": 2013.0
    },
    {
      "title": "Antitrust",
      "budget": 30000000,
      "revenue": 18195610,
      "vote_average": 5.8,
      "popularity": 8.359599,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Glory",
      "budget": 18000000,
      "revenue": 26828365,
      "vote_average": 7.4,
      "popularity": 16.102271,
      "genre": "War",
      "year": 1989.0
    },
    {
      "title": "Miss Potter",
      "budget": 30000000,
      "revenue": 35078241,
      "vote_average": 6.3,
      "popularity": 8.386432,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "DOA: Dead or Alive",
      "budget": 21000000,
      "revenue": 480314,
      "vote_average": 5.0,
      "popularity": 12.790408,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "The Assassination of Jesse James by the Coward Robert Ford",
      "budget": 30000000,
      "revenue": 14711793,
      "vote_average": 7.0,
      "popularity": 35.53352,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "1911",
      "budget": 30000000,
      "revenue": 108348,
      "vote_average": 5.0,
      "popularity": 4.065212,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Machine Gun Preacher",
      "budget": 30000000,
      "revenue": 2527904,
      "vote_average": 6.4,
      "popularity": 13.268936,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Sausage Party",
      "budget": 19000000,
      "revenue": 140752617,
      "vote_average": 5.6,
      "popularity": 66.242737,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "Pitch Perfect 2",
      "budget": 29000000,
      "revenue": 287506194,
      "vote_average": 6.8,
      "popularity": 71.496894,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Walk the Line",
      "budget": 28000000,
      "revenue": 186438883,
      "vote_average": 7.3,
      "popularity": 35.580032,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Keeping the Faith",
      "budget": 30000000,
      "revenue": 37036004,
      "vote_average": 5.9,
      "popularity": 8.085872,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Confessions of a Dangerous Mind",
      "budget": 30000000,
      "revenue": 33013805,
      "vote_average": 6.6,
      "popularity": 18.165957,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Serving Sara",
      "budget": 29000000,
      "revenue": 16930185,
      "vote_average": 5.0,
      "popularity": 8.93941,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "The Boss",
      "budget": 29000000,
      "revenue": 78636257,
      "vote_average": 5.5,
      "popularity": 20.55509,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Seed of Chucky",
      "budget": 12000000,
      "revenue": 24829644,
      "vote_average": 4.9,
      "popularity": 12.653831,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "The Jacket",
      "budget": 29000000,
      "revenue": 21126225,
      "vote_average": 6.8,
      "popularity": 24.240361,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Aladdin",
      "budget": 28000000,
      "revenue": 504050219,
      "vote_average": 7.4,
      "popularity": 92.982009,
      "genre": "Animation",
      "year": 1992.0
    },
    {
      "title": "Straight Outta Compton",
      "budget": 28000000,
      "revenue": 201634991,
      "vote_average": 7.7,
      "popularity": 61.76233,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Indiana Jones and the Temple of Doom",
      "budget": 28000000,
      "revenue": 333000000,
      "vote_average": 7.1,
      "popularity": 66.976776,
      "genre": "Adventure",
      "year": 1984.0
    },
    {
      "title": "The Rugrats Movie",
      "budget": 30000000,
      "revenue": 100491683,
      "vote_average": 5.7,
      "popularity": 7.981116,
      "genre": "Animation",
      "year": 1998.0
    },
    {
      "title": "Along Came a Spider",
      "budget": 60000000,
      "revenue": 105178561,
      "vote_average": 6.1,
      "popularity": 21.252797,
      "genre": "Crime",
      "year": 2001.0
    },
    {
      "title": "Florence Foster Jenkins",
      "budget": 29000000,
      "revenue": 48902953,
      "vote_average": 6.6,
      "popularity": 19.237254,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Once Upon a Time in Mexico",
      "budget": 29000000,
      "revenue": 98185582,
      "vote_average": 6.2,
      "popularity": 27.555646,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Die Hard",
      "budget": 28000000,
      "revenue": 140767956,
      "vote_average": 7.5,
      "popularity": 66.169628,
      "genre": "Action",
      "year": 1988.0
    },
    {
      "title": "Role Models",
      "budget": 28000000,
      "revenue": 92380927,
      "vote_average": 6.4,
      "popularity": 24.917665,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "The Big Short",
      "budget": 28000000,
      "revenue": 133346506,
      "vote_average": 7.3,
      "popularity": 57.518472,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Miracle",
      "budget": 28000000,
      "revenue": 64445708,
      "vote_average": 7.0,
      "popularity": 7.534003,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Dawn of the Dead",
      "budget": 28000000,
      "revenue": 102356381,
      "vote_average": 6.8,
      "popularity": 44.529429,
      "genre": "Fantasy",
      "year": 2004.0
    },
    {
      "title": "The Wedding Planner",
      "budget": 35000000,
      "revenue": 94728529,
      "vote_average": 5.5,
      "popularity": 14.949395,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Space Pirate Captain Harlock",
      "budget": 30000000,
      "revenue": 17137302,
      "vote_average": 6.5,
      "popularity": 14.726338,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "The Royal Tenenbaums",
      "budget": 21000000,
      "revenue": 71441250,
      "vote_average": 7.4,
      "popularity": 24.13081,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Identity",
      "budget": 30000000,
      "revenue": 90259536,
      "vote_average": 7.1,
      "popularity": 45.915165,
      "genre": "Mystery",
      "year": 2003.0
    },
    {
      "title": "Last Vegas",
      "budget": 28000000,
      "revenue": 134402450,
      "vote_average": 6.4,
      "popularity": 28.043508,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "For Your Eyes Only",
      "budget": 28000000,
      "revenue": 195312802,
      "vote_average": 6.3,
      "popularity": 26.090746,
      "genre": "Adventure",
      "year": 1981.0
    },
    {
      "title": "Serendipity",
      "budget": 28000000,
      "revenue": 77516304,
      "vote_average": 6.6,
      "popularity": 14.530803,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Timecop",
      "budget": 27000000,
      "revenue": 101646581,
      "vote_average": 5.5,
      "popularity": 13.308127,
      "genre": "Thriller",
      "year": 1994.0
    },
    {
      "title": "Zoolander",
      "budget": 28000000,
      "revenue": 60780981,
      "vote_average": 6.1,
      "popularity": 38.0958,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Safe Haven",
      "budget": 28000000,
      "revenue": 97594140,
      "vote_average": 6.9,
      "popularity": 37.729059,
      "genre": "Romance",
      "year": 2013.0
    },
    {
      "title": "Hocus Pocus",
      "budget": 28000000,
      "revenue": 39514713,
      "vote_average": 6.4,
      "popularity": 18.650748,
      "genre": "Comedy",
      "year": 1993.0
    },
    {
      "title": "No Reservations",
      "budget": 28000000,
      "revenue": 92601050,
      "vote_average": 6.1,
      "popularity": 15.794946,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Kick-Ass",
      "budget": 28000000,
      "revenue": 96188903,
      "vote_average": 7.1,
      "popularity": 45.054936,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "30 Minutes or Less",
      "budget": 28000000,
      "revenue": 40547440,
      "vote_average": 5.6,
      "popularity": 25.039383,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Dracula 2000",
      "budget": 28000000,
      "revenue": 33000337,
      "vote_average": 4.6,
      "popularity": 6.756771,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "Alexander and the Terrible, Horrible, No Good, Very Bad Day",
      "budget": 28000000,
      "revenue": 100654149,
      "vote_average": 6.1,
      "popularity": 22.14595,
      "genre": "Family",
      "year": 2014.0
    },
    {
      "title": "Pride & Prejudice",
      "budget": 28000000,
      "revenue": 121147947,
      "vote_average": 7.7,
      "popularity": 36.58383,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Blade Runner",
      "budget": 28000000,
      "revenue": 33139618,
      "vote_average": 7.9,
      "popularity": 94.056131,
      "genre": "Science Fiction",
      "year": 1982.0
    },
    {
      "title": "Rob Roy",
      "budget": 28000000,
      "revenue": 31596911,
      "vote_average": 6.5,
      "popularity": 10.703456,
      "genre": "Adventure",
      "year": 1995.0
    },
    {
      "title": "3 Days to Kill",
      "budget": 28000000,
      "revenue": 52597999,
      "vote_average": 6.0,
      "popularity": 41.638961,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "We Own the Night",
      "budget": 21000000,
      "revenue": 54926886,
      "vote_average": 6.5,
      "popularity": 14.518708,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Winged Migration",
      "budget": 35866397,
      "revenue": 20217080,
      "vote_average": 7.0,
      "popularity": 3.75074,
      "genre": "Documentary",
      "year": 2001.0
    },
    {
      "title": "Just My Luck",
      "budget": 28000000,
      "revenue": 38159905,
      "vote_average": 5.8,
      "popularity": 22.074306,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Mystery, Alaska",
      "budget": 28000000,
      "revenue": 8888143,
      "vote_average": 6.0,
      "popularity": 4.436792,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "The Spy Next Door",
      "budget": 28000000,
      "revenue": 45236543,
      "vote_average": 5.5,
      "popularity": 14.639324,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "A Simple Wish",
      "budget": 28000000,
      "revenue": 8345056,
      "vote_average": 5.5,
      "popularity": 1.767479,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "Ghosts of Mars",
      "budget": 28000000,
      "revenue": 14010832,
      "vote_average": 4.8,
      "popularity": 13.145205,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Our Brand Is Crisis",
      "budget": 28000000,
      "revenue": 7002261,
      "vote_average": 5.8,
      "popularity": 12.921594,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Pride and Prejudice and Zombies",
      "budget": 28000000,
      "revenue": 16374328,
      "vote_average": 5.5,
      "popularity": 28.397048,
      "genre": "Romance",
      "year": 2016.0
    },
    {
      "title": "Kundun",
      "budget": 28000000,
      "revenue": 5684789,
      "vote_average": 6.8,
      "popularity": 7.039189,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "How to Lose Friends & Alienate People",
      "budget": 27000000,
      "revenue": 17286299,
      "vote_average": 6.2,
      "popularity": 16.785866,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Kick-Ass 2",
      "budget": 28000000,
      "revenue": 60700000,
      "vote_average": 6.3,
      "popularity": 40.28635,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Alatriste",
      "budget": 24000000,
      "revenue": 23321954,
      "vote_average": 5.6,
      "popularity": 6.009644,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Brick Mansions",
      "budget": 28000000,
      "revenue": 68896829,
      "vote_average": 5.7,
      "popularity": 25.520976,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Octopussy",
      "budget": 27500000,
      "revenue": 187500000,
      "vote_average": 6.2,
      "popularity": 25.633663,
      "genre": "Adventure",
      "year": 1983.0
    },
    {
      "title": "Knocked Up",
      "budget": 30000000,
      "revenue": 219076518,
      "vote_average": 6.2,
      "popularity": 22.527211,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "My Sister's Keeper",
      "budget": 30000000,
      "revenue": 95714875,
      "vote_average": 7.1,
      "popularity": 24.09152,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Welcome Home Roscoe Jenkins",
      "budget": 35000000,
      "revenue": 43650785,
      "vote_average": 5.7,
      "popularity": 6.248273,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "A Passage to India",
      "budget": 8000000,
      "revenue": 27187653,
      "vote_average": 6.9,
      "popularity": 9.548391,
      "genre": "Drama",
      "year": 1984.0
    },
    {
      "title": "Notes on a Scandal",
      "budget": 15000000,
      "revenue": 49469904,
      "vote_average": 6.9,
      "popularity": 12.576381,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Rendition",
      "budget": 27500000,
      "revenue": 24748670,
      "vote_average": 6.2,
      "popularity": 12.741073,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Star Trek VI: The Undiscovered Country",
      "budget": 27000000,
      "revenue": 96900000,
      "vote_average": 6.7,
      "popularity": 16.188572,
      "genre": "Science Fiction",
      "year": 1991.0
    },
    {
      "title": "Kiss the Girls",
      "budget": 27000000,
      "revenue": 60527873,
      "vote_average": 6.2,
      "popularity": 18.913,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "The Blues Brothers",
      "budget": 27000000,
      "revenue": 115229890,
      "vote_average": 7.5,
      "popularity": 44.714264,
      "genre": "Music",
      "year": 1980.0
    },
    {
      "title": "The Sisterhood of the Traveling Pants 2",
      "budget": 27000000,
      "revenue": 44352417,
      "vote_average": 6.0,
      "popularity": 11.870301,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "About a Boy",
      "budget": 27000000,
      "revenue": 129000000,
      "vote_average": 6.6,
      "popularity": 28.227984,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Lake Placid",
      "budget": 27000000,
      "revenue": 56870414,
      "vote_average": 5.5,
      "popularity": 11.678561,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "Lucky Number Slevin",
      "budget": 27000000,
      "revenue": 56308881,
      "vote_average": 7.4,
      "popularity": 36.921445,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Right Stuff",
      "budget": 27000000,
      "revenue": 21500000,
      "vote_average": 7.3,
      "popularity": 17.567332,
      "genre": "Drama",
      "year": 1983.0
    },
    {
      "title": "Anonymous",
      "budget": 30000000,
      "revenue": 15395087,
      "vote_average": 6.3,
      "popularity": 16.698316,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The NeverEnding Story",
      "budget": 27000000,
      "revenue": 20158808,
      "vote_average": 7.0,
      "popularity": 47.862016,
      "genre": "Drama",
      "year": 1984.0
    },
    {
      "title": "Dark City",
      "budget": 27000000,
      "revenue": 27200316,
      "vote_average": 7.2,
      "popularity": 39.324831,
      "genre": "Mystery",
      "year": 1998.0
    },
    {
      "title": "Return to Oz",
      "budget": 25000000,
      "revenue": 11137801,
      "vote_average": 6.7,
      "popularity": 5.650125,
      "genre": "Adventure",
      "year": 1985.0
    },
    {
      "title": "The Newton Boys",
      "budget": 27000000,
      "revenue": 76000000,
      "vote_average": 5.9,
      "popularity": 3.123583,
      "genre": "Crime",
      "year": 1998.0
    },
    {
      "title": "Case 39",
      "budget": 27000000,
      "revenue": 29000000,
      "vote_average": 6.1,
      "popularity": 23.917982,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "Suspect Zero",
      "budget": 27000000,
      "revenue": 13000000,
      "vote_average": 5.5,
      "popularity": 8.715822,
      "genre": "Crime",
      "year": 2004.0
    },
    {
      "title": "Spy Kids: All the Time in the World",
      "budget": 27000000,
      "revenue": 85564310,
      "vote_average": 4.4,
      "popularity": 14.788073,
      "genre": "Family",
      "year": 2011.0
    },
    {
      "title": "Money Monster",
      "budget": 27000000,
      "revenue": 93282604,
      "vote_average": 6.5,
      "popularity": 38.279458,
      "genre": "Thriller",
      "year": 2016.0
    },
    {
      "title": "Mindhunters",
      "budget": 27000000,
      "revenue": 21148829,
      "vote_average": 6.3,
      "popularity": 17.193659,
      "genre": "Mystery",
      "year": 2004.0
    },
    {
      "title": "What Just Happened",
      "budget": 25000000,
      "revenue": 6673422,
      "vote_average": 5.2,
      "popularity": 8.31653,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Paul Blart: Mall Cop",
      "budget": 26000000,
      "revenue": 183293131,
      "vote_average": 5.2,
      "popularity": 31.250383,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Freaky Friday",
      "budget": 26000000,
      "revenue": 110230332,
      "vote_average": 6.0,
      "popularity": 24.345651,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "The 40 Year Old Virgin",
      "budget": 26000000,
      "revenue": 109449237,
      "vote_average": 6.2,
      "popularity": 38.473732,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Shakespeare in Love",
      "budget": 25000000,
      "revenue": 289317794,
      "vote_average": 6.8,
      "popularity": 31.792964,
      "genre": "Romance",
      "year": 1998.0
    },
    {
      "title": "A Walk Among the Tombstones",
      "budget": 28000000,
      "revenue": 53181600,
      "vote_average": 6.2,
      "popularity": 61.309619,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "Kindergarten Cop",
      "budget": 15000000,
      "revenue": 201957688,
      "vote_average": 5.8,
      "popularity": 5.411154,
      "genre": "Comedy",
      "year": 1990.0
    },
    {
      "title": "Pineapple Express",
      "budget": 27000000,
      "revenue": 101624843,
      "vote_average": 6.6,
      "popularity": 41.832392,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Ever After: A Cinderella Story",
      "budget": 26000000,
      "revenue": 65705772,
      "vote_average": 6.8,
      "popularity": 21.988861,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Open Range",
      "budget": 22000000,
      "revenue": 68296293,
      "vote_average": 7.0,
      "popularity": 19.068175,
      "genre": "Western",
      "year": 2003.0
    },
    {
      "title": "Flatliners",
      "budget": 26000000,
      "revenue": 61489265,
      "vote_average": 6.3,
      "popularity": 24.114459,
      "genre": "Drama",
      "year": 1990.0
    },
    {
      "title": "A Bridge Too Far",
      "budget": 22000000,
      "revenue": 50750000,
      "vote_average": 6.9,
      "popularity": 20.256571,
      "genre": "Drama",
      "year": 1977.0
    },
    {
      "title": "Red Eye",
      "budget": 26000000,
      "revenue": 57891803,
      "vote_average": 6.2,
      "popularity": 8.802626,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Final Destination 2",
      "budget": 26000000,
      "revenue": 90426405,
      "vote_average": 5.9,
      "popularity": 37.355826,
      "genre": "Horror",
      "year": 2003.0
    },
    {
      "title": "O Brother, Where Art Thou?",
      "budget": 26000000,
      "revenue": 71868327,
      "vote_average": 7.3,
      "popularity": 39.742009,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Legion",
      "budget": 26000000,
      "revenue": 67918658,
      "vote_average": 5.2,
      "popularity": 30.981604,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "Pain & Gain",
      "budget": 25000000,
      "revenue": 86175291,
      "vote_average": 6.1,
      "popularity": 31.893932,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Clockstoppers",
      "budget": 26000000,
      "revenue": 38793283,
      "vote_average": 4.9,
      "popularity": 5.894163,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Brothers",
      "budget": 26000000,
      "revenue": 43318349,
      "vote_average": 6.8,
      "popularity": 22.07638,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Agent Cody Banks 2: Destination London",
      "budget": 26000000,
      "revenue": 28818995,
      "vote_average": 5.2,
      "popularity": 10.925618,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "New Year's Eve",
      "budget": 56000000,
      "revenue": 142044638,
      "vote_average": 5.7,
      "popularity": 21.219292,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Original Sin",
      "budget": 42000000,
      "revenue": 35402320,
      "vote_average": 5.8,
      "popularity": 14.831402,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "The Raven",
      "budget": 26000000,
      "revenue": 29657751,
      "vote_average": 6.1,
      "popularity": 22.520842,
      "genre": "Crime",
      "year": 2012.0
    },
    {
      "title": "Welcome to Mooseport",
      "budget": 30000000,
      "revenue": 14000000,
      "vote_average": 4.8,
      "popularity": 3.314094,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Highlander: The Final Dimension",
      "budget": 26000000,
      "revenue": 36800000,
      "vote_average": 4.5,
      "popularity": 7.964451,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "Flipper",
      "budget": 25530000,
      "revenue": 20080020,
      "vote_average": 5.3,
      "popularity": 4.475007,
      "genre": "Adventure",
      "year": 1996.0
    },
    {
      "title": "Self\/less",
      "budget": 26000000,
      "revenue": 30523226,
      "vote_average": 6.3,
      "popularity": 66.097437,
      "genre": "Science Fiction",
      "year": 2015.0
    },
    {
      "title": "The Constant Gardener",
      "budget": 25000000,
      "revenue": 82466670,
      "vote_average": 6.8,
      "popularity": 20.679652,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Passion of the Christ",
      "budget": 30000000,
      "revenue": 611899420,
      "vote_average": 6.9,
      "popularity": 38.171417,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Mrs. Doubtfire",
      "budget": 25000000,
      "revenue": 441286195,
      "vote_average": 7.0,
      "popularity": 30.884535,
      "genre": "Comedy",
      "year": 1993.0
    },
    {
      "title": "Rain Man",
      "budget": 25000000,
      "revenue": 412800000,
      "vote_average": 7.6,
      "popularity": 49.510658,
      "genre": "Drama",
      "year": 1988.0
    },
    {
      "title": "Gran Torino",
      "budget": 33000000,
      "revenue": 269958228,
      "vote_average": 7.8,
      "popularity": 50.7453,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "W.",
      "budget": 25100000,
      "revenue": 29506464,
      "vote_average": 6.1,
      "popularity": 10.445391,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Taken",
      "budget": 25000000,
      "revenue": 226830568,
      "vote_average": 7.2,
      "popularity": 80.879032,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The Best of Me",
      "budget": 26000000,
      "revenue": 35926213,
      "vote_average": 7.2,
      "popularity": 33.93914,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Bodyguard",
      "budget": 25000000,
      "revenue": 411006740,
      "vote_average": 6.1,
      "popularity": 26.576385,
      "genre": "Thriller",
      "year": 1992.0
    },
    {
      "title": "Schindler's List",
      "budget": 22000000,
      "revenue": 321365567,
      "vote_average": 8.3,
      "popularity": 104.469351,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "The Help",
      "budget": 25000000,
      "revenue": 124272124,
      "vote_average": 7.8,
      "popularity": 42.191509,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Fifth Estate",
      "budget": 28000000,
      "revenue": 8555008,
      "vote_average": 5.7,
      "popularity": 20.267062,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Freddy vs. Jason",
      "budget": 30000000,
      "revenue": 114908830,
      "vote_average": 5.8,
      "popularity": 26.69592,
      "genre": "Horror",
      "year": 2003.0
    },
    {
      "title": "Jimmy Neutron: Boy Genius",
      "budget": 25000000,
      "revenue": 80936232,
      "vote_average": 5.6,
      "popularity": 12.739721,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Cloverfield",
      "budget": 25000000,
      "revenue": 170764026,
      "vote_average": 6.4,
      "popularity": 46.942396,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Teenage Mutant Ninja Turtles II: The Secret of the Ooze",
      "budget": 25000000,
      "revenue": 78000000,
      "vote_average": 5.8,
      "popularity": 15.505137,
      "genre": "Science Fiction",
      "year": 1991.0
    },
    {
      "title": "The Untouchables",
      "budget": 25000000,
      "revenue": 76270454,
      "vote_average": 7.6,
      "popularity": 38.272889,
      "genre": "Crime",
      "year": 1987.0
    },
    {
      "title": "No Country for Old Men",
      "budget": 25000000,
      "revenue": 171600000,
      "vote_average": 7.7,
      "popularity": 53.645267,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "Ride Along",
      "budget": 25000000,
      "revenue": 153997819,
      "vote_average": 6.1,
      "popularity": 28.468,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "Bridget Jones's Diary",
      "budget": 25000000,
      "revenue": 281929795,
      "vote_average": 6.5,
      "popularity": 35.310712,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Chocolat",
      "budget": 25000000,
      "revenue": 152500343,
      "vote_average": 6.8,
      "popularity": 28.727731,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Legally Blonde 2: Red, White & Blonde",
      "budget": 45000000,
      "revenue": 124914842,
      "vote_average": 5.1,
      "popularity": 4.340616,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Parental Guidance",
      "budget": 25000000,
      "revenue": 119772232,
      "vote_average": 5.7,
      "popularity": 14.604911,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "No Strings Attached",
      "budget": 25000000,
      "revenue": 147780440,
      "vote_average": 6.1,
      "popularity": 38.688822,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Tombstone",
      "budget": 25000000,
      "revenue": 56505065,
      "vote_average": 7.4,
      "popularity": 30.537845,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Romeo Must Die",
      "budget": 25000000,
      "revenue": 91036760,
      "vote_average": 6.0,
      "popularity": 19.750059,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Omen",
      "budget": 2800000,
      "revenue": 60922980,
      "vote_average": 7.2,
      "popularity": 25.939385,
      "genre": "Horror",
      "year": 1976.0
    },
    {
      "title": "Final Destination 3",
      "budget": 25000000,
      "revenue": 117719158,
      "vote_average": 5.8,
      "popularity": 31.64341,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "The Lucky One",
      "budget": 25000000,
      "revenue": 99357138,
      "vote_average": 6.8,
      "popularity": 26.811541,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Bridge to Terabithia",
      "budget": 60000000,
      "revenue": 137587063,
      "vote_average": 7.0,
      "popularity": 40.646102,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "Finding Neverland",
      "budget": 25000000,
      "revenue": 116766556,
      "vote_average": 7.2,
      "popularity": 34.160448,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "The Grey",
      "budget": 25000000,
      "revenue": 77278331,
      "vote_average": 6.4,
      "popularity": 48.552871,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Hide and Seek",
      "budget": 25000000,
      "revenue": 122644820,
      "vote_average": 6.1,
      "popularity": 18.228538,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Anchorman: The Legend of Ron Burgundy",
      "budget": 26000000,
      "revenue": 90574188,
      "vote_average": 6.7,
      "popularity": 29.342744,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "GoodFellas",
      "budget": 25000000,
      "revenue": 46836394,
      "vote_average": 8.2,
      "popularity": 63.654244,
      "genre": "Drama",
      "year": 1990.0
    },
    {
      "title": "Agent Cody Banks",
      "budget": 28000000,
      "revenue": 58795814,
      "vote_average": 5.0,
      "popularity": 11.859396,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "Nanny McPhee",
      "budget": 25000000,
      "revenue": 122489822,
      "vote_average": 6.4,
      "popularity": 24.356483,
      "genre": "Fantasy",
      "year": 2005.0
    },
    {
      "title": "Scarface",
      "budget": 25000000,
      "revenue": 65884703,
      "vote_average": 8.0,
      "popularity": 70.105981,
      "genre": "Action",
      "year": 1983.0
    },
    {
      "title": "The Last Emperor",
      "budget": 23000000,
      "revenue": 43984230,
      "vote_average": 7.4,
      "popularity": 21.189028,
      "genre": "Drama",
      "year": 1987.0
    },
    {
      "title": "Contraband",
      "budget": 25000000,
      "revenue": 63100000,
      "vote_average": 6.1,
      "popularity": 31.364901,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "There Will Be Blood",
      "budget": 25000000,
      "revenue": 77208711,
      "vote_average": 7.9,
      "popularity": 37.817905,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Undercover Brother",
      "budget": 25000000,
      "revenue": 41604473,
      "vote_average": 5.5,
      "popularity": 6.086083,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "The Sisterhood of the Traveling Pants",
      "budget": 25000000,
      "revenue": 39053061,
      "vote_average": 6.3,
      "popularity": 17.17372,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Kiss of the Dragon",
      "budget": 25000000,
      "revenue": 64437847,
      "vote_average": 6.4,
      "popularity": 16.936576,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "The House Bunny",
      "budget": 25000000,
      "revenue": 70442940,
      "vote_average": 5.6,
      "popularity": 25.838073,
      "genre": "Romance",
      "year": 2008.0
    },
    {
      "title": "Beauty Shop",
      "budget": 25000000,
      "revenue": 36351350,
      "vote_average": 5.4,
      "popularity": 5.625632,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Million Dollar Arm",
      "budget": 25000000,
      "revenue": 38307627,
      "vote_average": 6.6,
      "popularity": 17.312433,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Giver",
      "budget": 25000000,
      "revenue": 66980456,
      "vote_average": 6.4,
      "popularity": 53.811461,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Jeepers Creepers 2",
      "budget": 17000000,
      "revenue": 63102666,
      "vote_average": 5.5,
      "popularity": 19.045146,
      "genre": "Horror",
      "year": 2003.0
    },
    {
      "title": "Good Luck Chuck",
      "budget": 25000000,
      "revenue": 59192128,
      "vote_average": 5.5,
      "popularity": 21.729434,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Cradle 2 the Grave",
      "budget": 25000000,
      "revenue": 56489558,
      "vote_average": 5.8,
      "popularity": 12.837116,
      "genre": "Action",
      "year": 2003.0
    },
    {
      "title": "The Hours",
      "budget": 25000000,
      "revenue": 41597830,
      "vote_average": 7.0,
      "popularity": 20.953265,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "She's the Man",
      "budget": 20000000,
      "revenue": 33889159,
      "vote_average": 6.4,
      "popularity": 10.81439,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Mr. Bean's Holiday",
      "budget": 25000000,
      "revenue": 229736344,
      "vote_average": 6.1,
      "popularity": 27.683874,
      "genre": "Family",
      "year": 2007.0
    },
    {
      "title": "Anacondas: The Hunt for the Blood Orchid",
      "budget": 20000000,
      "revenue": 70992898,
      "vote_average": 4.9,
      "popularity": 9.855474,
      "genre": "Adventure",
      "year": 2004.0
    },
    {
      "title": "Blood Ties",
      "budget": 25500000,
      "revenue": 2415472,
      "vote_average": 6.0,
      "popularity": 12.756344,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "August Rush",
      "budget": 25000000,
      "revenue": 66122026,
      "vote_average": 7.1,
      "popularity": 29.533437,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Elizabeth",
      "budget": 30000000,
      "revenue": 82150642,
      "vote_average": 7.1,
      "popularity": 14.179538,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Bride of Chucky",
      "budget": 25000000,
      "revenue": 50671850,
      "vote_average": 5.5,
      "popularity": 14.340095,
      "genre": "Horror",
      "year": 1998.0
    },
    {
      "title": "Tora! Tora! Tora!",
      "budget": 25485000,
      "revenue": 29548291,
      "vote_average": 6.9,
      "popularity": 9.795985,
      "genre": "History",
      "year": 1970.0
    },
    {
      "title": "Spice World",
      "budget": 25000000,
      "revenue": 100000000,
      "vote_average": 4.7,
      "popularity": 6.889437,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "The Sitter",
      "budget": 25000000,
      "revenue": 34942188,
      "vote_average": 5.4,
      "popularity": 19.428994,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "The Shawshank Redemption",
      "budget": 25000000,
      "revenue": 28341469,
      "vote_average": 8.5,
      "popularity": 136.747729,
      "genre": "Drama",
      "year": 1994.0
    },
    {
      "title": "Crocodile Dundee in Los Angeles",
      "budget": 21150000,
      "revenue": 39438674,
      "vote_average": 4.7,
      "popularity": 6.081772,
      "genre": "Adventure",
      "year": 2001.0
    },
    {
      "title": "Kingpin",
      "budget": 27000000,
      "revenue": 25023434,
      "vote_average": 6.7,
      "popularity": 17.329269,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "The Gambler",
      "budget": 25000000,
      "revenue": 39171130,
      "vote_average": 5.7,
      "popularity": 22.622453,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "August: Osage County",
      "budget": 25000000,
      "revenue": 74188937,
      "vote_average": 6.9,
      "popularity": 20.561682,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Ice Princess",
      "budget": 25000000,
      "revenue": 27645491,
      "vote_average": 5.9,
      "popularity": 13.288177,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "A Lot Like Love",
      "budget": 30000000,
      "revenue": 42886719,
      "vote_average": 6.5,
      "popularity": 19.212552,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Eddie the Eagle",
      "budget": 23000000,
      "revenue": 46152800,
      "vote_average": 7.2,
      "popularity": 29.365851,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "He Got Game",
      "budget": 25000000,
      "revenue": 21567853,
      "vote_average": 6.7,
      "popularity": 10.232599,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Don Juan DeMarco",
      "budget": 25000000,
      "revenue": 22200000,
      "vote_average": 6.2,
      "popularity": 8.870614,
      "genre": "Romance",
      "year": 1994.0
    },
    {
      "title": "Dear John",
      "budget": 25000000,
      "revenue": 114977104,
      "vote_average": 6.6,
      "popularity": 19.402816,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Losers",
      "budget": 25000000,
      "revenue": 23580000,
      "vote_average": 6.2,
      "popularity": 24.903418,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Don't Be Afraid of the Dark",
      "budget": 25000000,
      "revenue": 36993168,
      "vote_average": 5.4,
      "popularity": 14.562197,
      "genre": "Fantasy",
      "year": 2010.0
    },
    {
      "title": "War",
      "budget": 25000000,
      "revenue": 40452643,
      "vote_average": 6.0,
      "popularity": 18.896239,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Punch-Drunk Love",
      "budget": 25000000,
      "revenue": 17000000,
      "vote_average": 6.9,
      "popularity": 15.960916,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "EuroTrip",
      "budget": 25000000,
      "revenue": 20796847,
      "vote_average": 6.5,
      "popularity": 25.848003,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Greatest Game Ever Played",
      "budget": 25000000,
      "revenue": 15431177,
      "vote_average": 6.9,
      "popularity": 7.538513,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Box",
      "budget": 30000000,
      "revenue": 33333531,
      "vote_average": 5.4,
      "popularity": 21.606001,
      "genre": "Thriller",
      "year": 2009.0
    },
    {
      "title": "The Next Best Thing",
      "budget": 25000000,
      "revenue": 24362772,
      "vote_average": 4.3,
      "popularity": 3.707511,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "My Soul to Take",
      "budget": 25000000,
      "revenue": 19829957,
      "vote_average": 5.2,
      "popularity": 7.001176,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Girl Next Door",
      "budget": 25000000,
      "revenue": 30411183,
      "vote_average": 6.3,
      "popularity": 39.784026,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Maximum Risk",
      "budget": 25000000,
      "revenue": 51702483,
      "vote_average": 5.2,
      "popularity": 10.115011,
      "genre": "Action",
      "year": 1996.0
    },
    {
      "title": "Legend",
      "budget": 25000000,
      "revenue": 42972994,
      "vote_average": 6.7,
      "popularity": 32.854557,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Shark Night",
      "budget": 28000000,
      "revenue": 10126458,
      "vote_average": 4.9,
      "popularity": 8.363702,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Draft Day",
      "budget": 25000000,
      "revenue": 28831145,
      "vote_average": 6.5,
      "popularity": 14.17009,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Conspirator",
      "budget": 25000000,
      "revenue": 15478800,
      "vote_average": 6.2,
      "popularity": 9.169271,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "Lords of Dogtown",
      "budget": 25000000,
      "revenue": 13411957,
      "vote_average": 7.0,
      "popularity": 8.127728,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The 33",
      "budget": 25000000,
      "revenue": 24902723,
      "vote_average": 6.0,
      "popularity": 10.699952,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Big Trouble in Little China",
      "budget": 25000000,
      "revenue": 11000000,
      "vote_average": 7.1,
      "popularity": 29.796394,
      "genre": "Action",
      "year": 1986.0
    },
    {
      "title": "Warrior",
      "budget": 25000000,
      "revenue": 23057115,
      "vote_average": 7.7,
      "popularity": 51.915025,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Michael Collins",
      "budget": 28000000,
      "revenue": 16900000,
      "vote_average": 6.7,
      "popularity": 8.314624,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Stop-Loss",
      "budget": 25000000,
      "revenue": 11207130,
      "vote_average": 6.1,
      "popularity": 4.002579,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Abandon",
      "budget": 25000000,
      "revenue": 10719357,
      "vote_average": 4.6,
      "popularity": 3.888776,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Brokedown Palace",
      "budget": 25000000,
      "revenue": 13000000,
      "vote_average": 6.2,
      "popularity": 7.296459,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "The Possession",
      "budget": 14000000,
      "revenue": 85446075,
      "vote_average": 5.8,
      "popularity": 21.680424,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "Mrs. Winterbourne",
      "budget": 25000000,
      "revenue": 10070000,
      "vote_average": 5.3,
      "popularity": 7.946769,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Straw Dogs",
      "budget": 25000000,
      "revenue": 10324441,
      "vote_average": 5.5,
      "popularity": 7.473455,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Hoax",
      "budget": 25000000,
      "revenue": 11772461,
      "vote_average": 6.4,
      "popularity": 5.073536,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "The Road",
      "budget": 32000000,
      "revenue": 27635305,
      "vote_average": 6.8,
      "popularity": 41.075532,
      "genre": "Adventure",
      "year": 2009.0
    },
    {
      "title": "Sheena",
      "budget": 25000000,
      "revenue": 5778353,
      "vote_average": 5.0,
      "popularity": 4.020194,
      "genre": "Action",
      "year": 1984.0
    },
    {
      "title": "Tank Girl",
      "budget": 25000000,
      "revenue": 4064495,
      "vote_average": 5.5,
      "popularity": 8.186936,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "Blindness",
      "budget": 25000000,
      "revenue": 19844979,
      "vote_average": 6.4,
      "popularity": 17.603823,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "BloodRayne",
      "budget": 25000000,
      "revenue": 2405420,
      "vote_average": 3.5,
      "popularity": 7.008216,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Carnage",
      "budget": 25000000,
      "revenue": 27603069,
      "vote_average": 7.0,
      "popularity": 20.011435,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Without Limits",
      "budget": 25000000,
      "revenue": 777423,
      "vote_average": 6.2,
      "popularity": 3.849873,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Me and Orson Welles",
      "budget": 25000000,
      "revenue": 2336172,
      "vote_average": 6.6,
      "popularity": 3.593165,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Best Offer",
      "budget": 13500000,
      "revenue": 19255873,
      "vote_average": 7.7,
      "popularity": 30.058263,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Bad Lieutenant: Port of Call - New Orleans",
      "budget": 25000000,
      "revenue": 10589102,
      "vote_average": 6.0,
      "popularity": 17.339852,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Little White Lies",
      "budget": 25000000,
      "revenue": 48531470,
      "vote_average": 7.1,
      "popularity": 15.279021,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Space Dogs",
      "budget": 25000000,
      "revenue": 6500000,
      "vote_average": 6.3,
      "popularity": 5.753564,
      "genre": "Family",
      "year": 2010.0
    },
    {
      "title": "The Counselor",
      "budget": 25000000,
      "revenue": 71009334,
      "vote_average": 5.0,
      "popularity": 35.022029,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Waterloo",
      "budget": 25000000,
      "revenue": 3052000,
      "vote_average": 7.0,
      "popularity": 1.894749,
      "genre": "History",
      "year": 1970.0
    },
    {
      "title": "Dangerous Liaisons",
      "budget": 14000000,
      "revenue": 34670720,
      "vote_average": 7.0,
      "popularity": 14.480628,
      "genre": "Drama",
      "year": 1988.0
    },
    {
      "title": "On the Road",
      "budget": 25000000,
      "revenue": 8784318,
      "vote_average": 5.5,
      "popularity": 14.613152,
      "genre": "Adventure",
      "year": 2012.0
    },
    {
      "title": "Star Trek IV: The Voyage Home",
      "budget": 24000000,
      "revenue": 133000000,
      "vote_average": 6.9,
      "popularity": 22.258428,
      "genre": "Science Fiction",
      "year": 1986.0
    },
    {
      "title": "Rocky Balboa",
      "budget": 24000000,
      "revenue": 155721132,
      "vote_average": 6.5,
      "popularity": 30.445257,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Scream 2",
      "budget": 24000000,
      "revenue": 172363301,
      "vote_average": 6.1,
      "popularity": 35.244037,
      "genre": "Horror",
      "year": 1997.0
    },
    {
      "title": "Jane Got a Gun",
      "budget": 25000000,
      "revenue": 1397284,
      "vote_average": 5.4,
      "popularity": 15.333575,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Think Like a Man Too",
      "budget": 24000000,
      "revenue": 70181428,
      "vote_average": 6.4,
      "popularity": 15.237142,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "The Whole Nine Yards",
      "budget": 41300000,
      "revenue": 106371651,
      "vote_average": 6.2,
      "popularity": 23.441135,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Footloose",
      "budget": 8200000,
      "revenue": 80035402,
      "vote_average": 6.4,
      "popularity": 25.03414,
      "genre": "Drama",
      "year": 1984.0
    },
    {
      "title": "Old School",
      "budget": 24000000,
      "revenue": 87055349,
      "vote_average": 6.6,
      "popularity": 24.70166,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "The Fisher King",
      "budget": 24000000,
      "revenue": 41895491,
      "vote_average": 7.2,
      "popularity": 16.146572,
      "genre": "Comedy",
      "year": 1991.0
    },
    {
      "title": "I Still Know What You Did Last Summer",
      "budget": 65000000,
      "revenue": 40002112,
      "vote_average": 5.1,
      "popularity": 20.793026,
      "genre": "Horror",
      "year": 1998.0
    },
    {
      "title": "Return to Me",
      "budget": 24000000,
      "revenue": 36609995,
      "vote_average": 6.1,
      "popularity": 5.771479,
      "genre": "Romance",
      "year": 2000.0
    },
    {
      "title": "Zack and Miri Make a Porno",
      "budget": 24000000,
      "revenue": 42105111,
      "vote_average": 6.1,
      "popularity": 27.326466,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "The Men Who Stare at Goats",
      "budget": 24000000,
      "revenue": 68729358,
      "vote_average": 5.9,
      "popularity": 20.69219,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Win a Date with Tad Hamilton!",
      "budget": 17000000,
      "revenue": 16980098,
      "vote_average": 5.5,
      "popularity": 7.701041,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Muppets from Space",
      "budget": 24000000,
      "revenue": 16290976,
      "vote_average": 5.8,
      "popularity": 6.589193,
      "genre": "Fantasy",
      "year": 1999.0
    },
    {
      "title": "The Wiz",
      "budget": 24000000,
      "revenue": 21049053,
      "vote_average": 5.9,
      "popularity": 2.753313,
      "genre": "Adventure",
      "year": 1978.0
    },
    {
      "title": "Ready to Rumble",
      "budget": 24000000,
      "revenue": 12372410,
      "vote_average": 4.7,
      "popularity": 3.113009,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Play It to the Bone",
      "budget": 24000000,
      "revenue": 8434146,
      "vote_average": 5.7,
      "popularity": 5.566203,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "I Don't Know How She Does It",
      "budget": 24000000,
      "revenue": 30551495,
      "vote_average": 5.0,
      "popularity": 8.630825,
      "genre": "Romance",
      "year": 2011.0
    },
    {
      "title": "Piranha 3D",
      "budget": 24000000,
      "revenue": 83188165,
      "vote_average": 5.3,
      "popularity": 23.343839,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Meet the Deedles",
      "budget": 24000000,
      "revenue": 4562146,
      "vote_average": 4.1,
      "popularity": 2.353441,
      "genre": "Animation",
      "year": 1998.0
    },
    {
      "title": "The Thief and the Cobbler",
      "budget": 28000000,
      "revenue": 669276,
      "vote_average": 6.8,
      "popularity": 2.439184,
      "genre": "Adventure",
      "year": 1993.0
    },
    {
      "title": "Faster",
      "budget": 24000000,
      "revenue": 23081726,
      "vote_average": 6.1,
      "popularity": 26.324874,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "Howl's Moving Castle",
      "budget": 24000000,
      "revenue": 234710455,
      "vote_average": 8.2,
      "popularity": 49.549984,
      "genre": "Fantasy",
      "year": 2004.0
    },
    {
      "title": "Zombieland",
      "budget": 23600000,
      "revenue": 102391382,
      "vote_average": 7.2,
      "popularity": 57.300674,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Waterboy",
      "budget": 23000000,
      "revenue": 185991646,
      "vote_average": 5.9,
      "popularity": 23.839127,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "The Empire Strikes Back",
      "budget": 18000000,
      "revenue": 538400000,
      "vote_average": 8.2,
      "popularity": 78.51783,
      "genre": "Adventure",
      "year": 1980.0
    },
    {
      "title": "Bad Boys",
      "budget": 19000000,
      "revenue": 141407024,
      "vote_average": 6.5,
      "popularity": 33.872182,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "The Naked Gun 2\u00bd: The Smell of Fear",
      "budget": 23000000,
      "revenue": 86930411,
      "vote_average": 6.6,
      "popularity": 27.33256,
      "genre": "Comedy",
      "year": 1991.0
    },
    {
      "title": "Final Destination",
      "budget": 23000000,
      "revenue": 53302314,
      "vote_average": 6.4,
      "popularity": 38.799596,
      "genre": "Horror",
      "year": 2000.0
    },
    {
      "title": "The Ides of March",
      "budget": 12500000,
      "revenue": 75993061,
      "vote_average": 6.5,
      "popularity": 20.317469,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Pitch Black",
      "budget": 23000000,
      "revenue": 53187659,
      "vote_average": 6.7,
      "popularity": 18.493202,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "Her",
      "budget": 23000000,
      "revenue": 47351251,
      "vote_average": 7.9,
      "popularity": 53.682367,
      "genre": "Romance",
      "year": 2013.0
    },
    {
      "title": "Joy Ride",
      "budget": 23000000,
      "revenue": 36642838,
      "vote_average": 6.3,
      "popularity": 11.183197,
      "genre": "Mystery",
      "year": 2001.0
    },
    {
      "title": "Anywhere But Here",
      "budget": 23000000,
      "revenue": 18653615,
      "vote_average": 5.9,
      "popularity": 8.976738,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Haywire",
      "budget": 23000000,
      "revenue": 33372606,
      "vote_average": 5.6,
      "popularity": 26.257951,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Jaws: The Revenge",
      "budget": 23000000,
      "revenue": 51881013,
      "vote_average": 3.5,
      "popularity": 12.777008,
      "genre": "Adventure",
      "year": 1987.0
    },
    {
      "title": "The End of the Affair",
      "budget": 23000000,
      "revenue": 10827816,
      "vote_average": 6.6,
      "popularity": 6.921263,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Harley Davidson and the Marlboro Man",
      "budget": 23000000,
      "revenue": 7434726,
      "vote_average": 6.1,
      "popularity": 12.869436,
      "genre": "Action",
      "year": 1991.0
    },
    {
      "title": "In the Valley of Elah",
      "budget": 23000000,
      "revenue": 29541790,
      "vote_average": 6.6,
      "popularity": 15.676123,
      "genre": "History",
      "year": 2007.0
    },
    {
      "title": "Cheri",
      "budget": 23000000,
      "revenue": 9366227,
      "vote_average": 5.9,
      "popularity": 5.494047,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Vanity Fair",
      "budget": 23000000,
      "revenue": 16123851,
      "vote_average": 5.5,
      "popularity": 6.618149,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Bodyguards and Assassins",
      "budget": 23000000,
      "revenue": 5837674,
      "vote_average": 6.5,
      "popularity": 7.876883,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "1408",
      "budget": 25000000,
      "revenue": 94679598,
      "vote_average": 6.5,
      "popularity": 35.169779,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "Spaceballs",
      "budget": 22700000,
      "revenue": 38119483,
      "vote_average": 6.7,
      "popularity": 39.890798,
      "genre": "Comedy",
      "year": 1987.0
    },
    {
      "title": "The Water Diviner",
      "budget": 22500000,
      "revenue": 15520023,
      "vote_average": 6.8,
      "popularity": 22.096286,
      "genre": "War",
      "year": 2014.0
    },
    {
      "title": "Ghost",
      "budget": 22000000,
      "revenue": 505000000,
      "vote_average": 6.9,
      "popularity": 41.967005,
      "genre": "Fantasy",
      "year": 1990.0
    },
    {
      "title": "There's Something About Mary",
      "budget": 23000000,
      "revenue": 369884651,
      "vote_average": 6.5,
      "popularity": 57.110486,
      "genre": "Romance",
      "year": 1998.0
    },
    {
      "title": "The Santa Clause",
      "budget": 22000000,
      "revenue": 189833357,
      "vote_average": 6.3,
      "popularity": 16.234053,
      "genre": "Fantasy",
      "year": 1994.0
    },
    {
      "title": "The Rookie",
      "budget": 20000000,
      "revenue": 75597042,
      "vote_average": 6.5,
      "popularity": 11.263361,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Game Plan",
      "budget": 22000000,
      "revenue": 147880543,
      "vote_average": 6.0,
      "popularity": 20.699212,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "The Bridges of Madison County",
      "budget": 24000000,
      "revenue": 182016617,
      "vote_average": 7.3,
      "popularity": 17.606087,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "The Animal",
      "budget": 22000000,
      "revenue": 84772742,
      "vote_average": 4.6,
      "popularity": 13.786075,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Gandhi",
      "budget": 22000000,
      "revenue": 77737889,
      "vote_average": 7.4,
      "popularity": 35.227212,
      "genre": "Drama",
      "year": 1982.0
    },
    {
      "title": "The Hundred-Foot Journey",
      "budget": 22000000,
      "revenue": 88880821,
      "vote_average": 7.3,
      "popularity": 27.898438,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Net",
      "budget": 22000000,
      "revenue": 110627965,
      "vote_average": 5.6,
      "popularity": 23.218144,
      "genre": "Crime",
      "year": 1995.0
    },
    {
      "title": "I Am Sam",
      "budget": 22000000,
      "revenue": 92542418,
      "vote_average": 7.2,
      "popularity": 26.071644,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Son of God",
      "budget": 22000000,
      "revenue": 67800064,
      "vote_average": 5.9,
      "popularity": 9.175762,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Underworld",
      "budget": 22000000,
      "revenue": 95708457,
      "vote_average": 6.6,
      "popularity": 81.829237,
      "genre": "Fantasy",
      "year": 2003.0
    },
    {
      "title": "Derailed",
      "budget": 22000000,
      "revenue": 57479076,
      "vote_average": 6.1,
      "popularity": 17.7091,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Informant!",
      "budget": 22000000,
      "revenue": 35424826,
      "vote_average": 6.0,
      "popularity": 17.772518,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Deuce Bigalow: European Gigolo",
      "budget": 22000000,
      "revenue": 22400154,
      "vote_average": 4.7,
      "popularity": 10.259461,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Delivery Man",
      "budget": 26000000,
      "revenue": 51164106,
      "vote_average": 6.2,
      "popularity": 30.114383,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Saving Silverman",
      "budget": 22000000,
      "revenue": 19351569,
      "vote_average": 5.4,
      "popularity": 12.887673,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Diary of a Wimpy Kid: Dog Days",
      "budget": 22000000,
      "revenue": 77112176,
      "vote_average": 6.0,
      "popularity": 13.410919,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Jay and Silent Bob Strike Back",
      "budget": 22000000,
      "revenue": 33788161,
      "vote_average": 6.4,
      "popularity": 21.865021,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The Glass House",
      "budget": 30000000,
      "revenue": 23619609,
      "vote_average": 5.4,
      "popularity": 9.448517,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Hail, Caesar!",
      "budget": 22000000,
      "revenue": 63647656,
      "vote_average": 5.7,
      "popularity": 39.006187,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Homefront",
      "budget": 22000000,
      "revenue": 43058898,
      "vote_average": 6.4,
      "popularity": 35.737655,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Little Vampire",
      "budget": 22000000,
      "revenue": 13555988,
      "vote_average": 6.1,
      "popularity": 4.365196,
      "genre": "Family",
      "year": 2000.0
    },
    {
      "title": "RoboCop 3",
      "budget": 22000000,
      "revenue": 10696210,
      "vote_average": 4.2,
      "popularity": 14.725467,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "The Transporter Refueled",
      "budget": 25000000,
      "revenue": 72629670,
      "vote_average": 5.2,
      "popularity": 25.002715,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Black Book",
      "budget": 21000000,
      "revenue": 26193068,
      "vote_average": 7.2,
      "popularity": 13.906611,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Joyeux No\u00ebl",
      "budget": 22000000,
      "revenue": 17709155,
      "vote_average": 7.2,
      "popularity": 13.960945,
      "genre": "Romance",
      "year": 2005.0
    },
    {
      "title": "Hit & Run",
      "budget": 2000000,
      "revenue": 14400000,
      "vote_average": 5.5,
      "popularity": 16.668854,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Before I Go to Sleep",
      "budget": 22000000,
      "revenue": 15447154,
      "vote_average": 6.2,
      "popularity": 48.784734,
      "genre": "Mystery",
      "year": 2014.0
    },
    {
      "title": "Sorcerer",
      "budget": 22000000,
      "revenue": 12000000,
      "vote_average": 7.4,
      "popularity": 9.088209,
      "genre": "Action",
      "year": 1977.0
    },
    {
      "title": "Stone",
      "budget": 22000000,
      "revenue": 9479718,
      "vote_average": 5.2,
      "popularity": 12.445176,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Out of the Furnace",
      "budget": 22000000,
      "revenue": 15400000,
      "vote_average": 6.5,
      "popularity": 29.230298,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Michael Clayton",
      "budget": 25000000,
      "revenue": 92991835,
      "vote_average": 6.5,
      "popularity": 18.961323,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Underdogs",
      "budget": 22000000,
      "revenue": 24000000,
      "vote_average": 6.0,
      "popularity": 14.866351,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "To Rome with Love",
      "budget": 17000000,
      "revenue": 73244881,
      "vote_average": 5.6,
      "popularity": 15.013386,
      "genre": "Romance",
      "year": 2012.0
    },
    {
      "title": "Firefox",
      "budget": 18000000,
      "revenue": 70687344,
      "vote_average": 5.5,
      "popularity": 8.700565,
      "genre": "Science Fiction",
      "year": 1982.0
    },
    {
      "title": "Teenage Mutant Ninja Turtles III",
      "budget": 21000000,
      "revenue": 42000000,
      "vote_average": 5.1,
      "popularity": 10.207065,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Hardball",
      "budget": 32000000,
      "revenue": 40222729,
      "vote_average": 6.3,
      "popularity": 5.683281,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Silver Linings Playbook",
      "budget": 21000000,
      "revenue": 205738714,
      "vote_average": 6.9,
      "popularity": 63.599973,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Freedom Writers",
      "budget": 21000000,
      "revenue": 41170784,
      "vote_average": 7.5,
      "popularity": 17.746981,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "The Transporter",
      "budget": 21000000,
      "revenue": 43928932,
      "vote_average": 6.6,
      "popularity": 34.433521,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Never Back Down",
      "budget": 20000000,
      "revenue": 41627431,
      "vote_average": 6.4,
      "popularity": 26.21425,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Rage: Carrie 2",
      "budget": 21000000,
      "revenue": 17762705,
      "vote_average": 5.1,
      "popularity": 4.781538,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "Away We Go",
      "budget": 17000000,
      "revenue": 14899417,
      "vote_average": 6.7,
      "popularity": 10.13559,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Swing Vote",
      "budget": 21000000,
      "revenue": 17600000,
      "vote_average": 5.8,
      "popularity": 5.815881,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Moonlight Mile",
      "budget": 21000000,
      "revenue": 10011050,
      "vote_average": 6.5,
      "popularity": 8.982335,
      "genre": "Romance",
      "year": 2002.0
    },
    {
      "title": "The Beaver",
      "budget": 21000000,
      "revenue": 970816,
      "vote_average": 6.3,
      "popularity": 13.847872,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Best Little Whorehouse in Texas",
      "budget": 35000000,
      "revenue": 69701637,
      "vote_average": 5.9,
      "popularity": 4.189378,
      "genre": "Comedy",
      "year": 1982.0
    },
    {
      "title": "eXistenZ",
      "budget": 15000000,
      "revenue": 2856712,
      "vote_average": 6.7,
      "popularity": 21.928025,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Raiders of the Lost Ark",
      "budget": 18000000,
      "revenue": 389925971,
      "vote_average": 7.7,
      "popularity": 68.159596,
      "genre": "Adventure",
      "year": 1981.0
    },
    {
      "title": "Home Alone 2: Lost in New York",
      "budget": 18000000,
      "revenue": 358991681,
      "vote_average": 6.3,
      "popularity": 81.487685,
      "genre": "Comedy",
      "year": 1992.0
    },
    {
      "title": "Close Encounters of the Third Kind",
      "budget": 20000000,
      "revenue": 303788635,
      "vote_average": 7.2,
      "popularity": 52.456505,
      "genre": "Science Fiction",
      "year": 1977.0
    },
    {
      "title": "Pulse",
      "budget": 38000000,
      "revenue": 29907685,
      "vote_average": 5.0,
      "popularity": 9.662715,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "Beverly Hills Cop II",
      "budget": 20000000,
      "revenue": 299965036,
      "vote_average": 6.1,
      "popularity": 25.28436,
      "genre": "Action",
      "year": 1987.0
    },
    {
      "title": "Bringing Down the House",
      "budget": 20000000,
      "revenue": 132675402,
      "vote_average": 5.4,
      "popularity": 8.351385,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "The Silence of the Lambs",
      "budget": 19000000,
      "revenue": 272742922,
      "vote_average": 8.1,
      "popularity": 18.174804,
      "genre": "Crime",
      "year": 1991.0
    },
    {
      "title": "Wayne's World",
      "budget": 20000000,
      "revenue": 121697323,
      "vote_average": 6.5,
      "popularity": 21.815122,
      "genre": "Music",
      "year": 1992.0
    },
    {
      "title": "Jackass 3D",
      "budget": 20000000,
      "revenue": 117224271,
      "vote_average": 6.4,
      "popularity": 20.99174,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Jaws 2",
      "budget": 20000000,
      "revenue": 187884007,
      "vote_average": 5.9,
      "popularity": 19.636044,
      "genre": "Horror",
      "year": 1978.0
    },
    {
      "title": "Beverly Hills Chihuahua",
      "budget": 20000000,
      "revenue": 149281606,
      "vote_average": 4.9,
      "popularity": 12.25264,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "The Conjuring",
      "budget": 13000000,
      "revenue": 318000141,
      "vote_average": 7.4,
      "popularity": 49.975409,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "Are We There Yet?",
      "budget": 32000000,
      "revenue": 97918663,
      "vote_average": 5.2,
      "popularity": 13.590677,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Tammy",
      "budget": 20000000,
      "revenue": 100525432,
      "vote_average": 5.0,
      "popularity": 21.657563,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "School of Rock",
      "budget": 35000000,
      "revenue": 131282949,
      "vote_average": 6.7,
      "popularity": 43.057323,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Mortal Kombat",
      "budget": 18000000,
      "revenue": 122195920,
      "vote_average": 5.4,
      "popularity": 16.470895,
      "genre": "Action",
      "year": 1995.0
    },
    {
      "title": "White Chicks",
      "budget": 37000000,
      "revenue": 113086475,
      "vote_average": 6.3,
      "popularity": 28.703007,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Descendants",
      "budget": 20000000,
      "revenue": 177243185,
      "vote_average": 6.7,
      "popularity": 40.903931,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "12 Years a Slave",
      "budget": 20000000,
      "revenue": 187000000,
      "vote_average": 7.9,
      "popularity": 95.9229,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Drumline",
      "budget": 20000000,
      "revenue": 57588485,
      "vote_average": 6.2,
      "popularity": 4.748929,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Why Did I Get Married Too?",
      "budget": 20000000,
      "revenue": 60072596,
      "vote_average": 6.1,
      "popularity": 2.986286,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Edward Scissorhands",
      "budget": 20000000,
      "revenue": 53000000,
      "vote_average": 7.5,
      "popularity": 47.51363,
      "genre": "Fantasy",
      "year": 1990.0
    },
    {
      "title": "Me Before You",
      "budget": 20000000,
      "revenue": 207945075,
      "vote_average": 7.6,
      "popularity": 53.161905,
      "genre": "Drama",
      "year": 2016.0
    },
    {
      "title": "The French Connection",
      "budget": 1800000,
      "revenue": 41158757,
      "vote_average": 7.4,
      "popularity": 15.978136,
      "genre": "Action",
      "year": 1971.0
    },
    {
      "title": "Bad Moms",
      "budget": 20000000,
      "revenue": 183936074,
      "vote_average": 6.3,
      "popularity": 42.512296,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Date Movie",
      "budget": 20000000,
      "revenue": 48548426,
      "vote_average": 3.6,
      "popularity": 10.098722,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Return to Never Land",
      "budget": 20000000,
      "revenue": 109862682,
      "vote_average": 6.1,
      "popularity": 15.341196,
      "genre": "Adventure",
      "year": 2002.0
    },
    {
      "title": "Selma",
      "budget": 20000000,
      "revenue": 66787908,
      "vote_average": 7.4,
      "popularity": 29.023184,
      "genre": "History",
      "year": 2014.0
    },
    {
      "title": "The Jungle Book 2",
      "budget": 20000000,
      "revenue": 135680000,
      "vote_average": 5.6,
      "popularity": 19.819893,
      "genre": "Family",
      "year": 2003.0
    },
    {
      "title": "Boogeyman",
      "budget": 20000000,
      "revenue": 67192859,
      "vote_average": 4.6,
      "popularity": 11.62423,
      "genre": "Thriller",
      "year": 2005.0
    },
    {
      "title": "Premonition",
      "budget": 20000000,
      "revenue": 84146832,
      "vote_average": 5.8,
      "popularity": 22.049787,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "The Tigger Movie",
      "budget": 30000000,
      "revenue": 45554533,
      "vote_average": 6.3,
      "popularity": 9.829859,
      "genre": "Animation",
      "year": 2000.0
    },
    {
      "title": "Orphan",
      "budget": 20000000,
      "revenue": 41596251,
      "vote_average": 6.7,
      "popularity": 29.295801,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "Max",
      "budget": 20000000,
      "revenue": 43967255,
      "vote_average": 6.8,
      "popularity": 14.136476,
      "genre": "Adventure",
      "year": 2015.0
    },
    {
      "title": "Epic Movie",
      "budget": 20000000,
      "revenue": 86865564,
      "vote_average": 3.2,
      "popularity": 6.064638,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Spotlight",
      "budget": 20000000,
      "revenue": 88346473,
      "vote_average": 7.8,
      "popularity": 41.503588,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Lakeview Terrace",
      "budget": 20000000,
      "revenue": 27640028,
      "vote_average": 5.9,
      "popularity": 20.495749,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Grudge 2",
      "budget": 20000000,
      "revenue": 39143839,
      "vote_average": 5.2,
      "popularity": 13.906944,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "How Stella Got Her Groove Back",
      "budget": 20000000,
      "revenue": 37672350,
      "vote_average": 6.0,
      "popularity": 2.003047,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Man of the Year",
      "budget": 20000000,
      "revenue": 41237648,
      "vote_average": 5.8,
      "popularity": 11.203335,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "The Black Hole",
      "budget": 20000000,
      "revenue": 35841901,
      "vote_average": 6.1,
      "popularity": 8.265317,
      "genre": "Adventure",
      "year": 1979.0
    },
    {
      "title": "The American",
      "budget": 20000000,
      "revenue": 65464324,
      "vote_average": 5.8,
      "popularity": 18.632156,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "Selena",
      "budget": 20000000,
      "revenue": 60000000,
      "vote_average": 7.0,
      "popularity": 6.92592,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Vampires Suck",
      "budget": 20000000,
      "revenue": 80547866,
      "vote_average": 4.2,
      "popularity": 17.165039,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "Babel",
      "budget": 25000000,
      "revenue": 135330182,
      "vote_average": 6.9,
      "popularity": 25.785925,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "This Is Where I Leave You",
      "budget": 19800000,
      "revenue": 41296320,
      "vote_average": 6.5,
      "popularity": 20.311684,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Doubt",
      "budget": 20000000,
      "revenue": 50907234,
      "vote_average": 7.0,
      "popularity": 20.975165,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Team America: World Police",
      "budget": 32000000,
      "revenue": 50907422,
      "vote_average": 6.6,
      "popularity": 26.509175,
      "genre": "Music",
      "year": 2004.0
    },
    {
      "title": "Texas Chainsaw 3D",
      "budget": 20000000,
      "revenue": 47241945,
      "vote_average": 5.3,
      "popularity": 26.497025,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "Scary Movie 5",
      "budget": 20000000,
      "revenue": 78378744,
      "vote_average": 4.6,
      "popularity": 36.819044,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Paint Your Wagon",
      "budget": 20000000,
      "revenue": 31678778,
      "vote_average": 6.2,
      "popularity": 7.902536,
      "genre": "Drama",
      "year": 1969.0
    },
    {
      "title": "Milk",
      "budget": 20000000,
      "revenue": 54586584,
      "vote_average": 7.1,
      "popularity": 30.909699,
      "genre": "History",
      "year": 2008.0
    },
    {
      "title": "Risen",
      "budget": 20000000,
      "revenue": 46069568,
      "vote_average": 5.7,
      "popularity": 16.663797,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Ghost Ship",
      "budget": 35000000,
      "revenue": 68349884,
      "vote_average": 5.3,
      "popularity": 27.724913,
      "genre": "Horror",
      "year": 2002.0
    },
    {
      "title": "A Very Harold & Kumar Christmas",
      "budget": 19000000,
      "revenue": 35387212,
      "vote_average": 6.0,
      "popularity": 17.971883,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Wild Things",
      "budget": 20000000,
      "revenue": 67200000,
      "vote_average": 6.3,
      "popularity": 25.041992,
      "genre": "Crime",
      "year": 1998.0
    },
    {
      "title": "The Debt",
      "budget": 20000000,
      "revenue": 45636368,
      "vote_average": 6.3,
      "popularity": 14.857884,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "High Fidelity",
      "budget": 30000000,
      "revenue": 47126295,
      "vote_average": 7.0,
      "popularity": 23.982956,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "The Bank Job",
      "budget": 20000000,
      "revenue": 64822796,
      "vote_average": 6.6,
      "popularity": 30.387754,
      "genre": "Thriller",
      "year": 2008.0
    },
    {
      "title": "Eternal Sunshine of the Spotless Mind",
      "budget": 20000000,
      "revenue": 72258126,
      "vote_average": 7.9,
      "popularity": 56.481487,
      "genre": "Science Fiction",
      "year": 2004.0
    },
    {
      "title": "You Again",
      "budget": 20000000,
      "revenue": 32005248,
      "vote_average": 6.0,
      "popularity": 19.962713,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Street Kings",
      "budget": 20000000,
      "revenue": 65569869,
      "vote_average": 6.3,
      "popularity": 18.666876,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "The World's End",
      "budget": 20000000,
      "revenue": 46089287,
      "vote_average": 6.7,
      "popularity": 55.964605,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Daybreakers",
      "budget": 20000000,
      "revenue": 51416464,
      "vote_average": 6.0,
      "popularity": 28.019226,
      "genre": "Fantasy",
      "year": 2009.0
    },
    {
      "title": "She's Out of My League",
      "budget": 20000000,
      "revenue": 49779728,
      "vote_average": 5.9,
      "popularity": 16.176976,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Monte Carlo",
      "budget": 20000000,
      "revenue": 17425000,
      "vote_average": 6.0,
      "popularity": 17.237143,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Stay Alive",
      "budget": 9000000,
      "revenue": 27105095,
      "vote_average": 5.3,
      "popularity": 4.34503,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "Alpha and Omega",
      "budget": 20000000,
      "revenue": 39300000,
      "vote_average": 5.3,
      "popularity": 12.300789,
      "genre": "Family",
      "year": 2010.0
    },
    {
      "title": "The Covenant",
      "budget": 20000000,
      "revenue": 37597471,
      "vote_average": 5.2,
      "popularity": 15.804814,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Shorts",
      "budget": 40000000,
      "revenue": 28972508,
      "vote_average": 5.1,
      "popularity": 4.100942,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "To Die For",
      "budget": 20000000,
      "revenue": 21284514,
      "vote_average": 6.7,
      "popularity": 12.309715,
      "genre": "Fantasy",
      "year": 1995.0
    },
    {
      "title": "Nerve",
      "budget": 20000000,
      "revenue": 83707310,
      "vote_average": 7.1,
      "popularity": 62.933899,
      "genre": "Mystery",
      "year": 2016.0
    },
    {
      "title": "Appaloosa",
      "budget": 20000000,
      "revenue": 20211394,
      "vote_average": 6.3,
      "popularity": 16.074397,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Psycho",
      "budget": 806948,
      "revenue": 32000000,
      "vote_average": 8.2,
      "popularity": 93.067866,
      "genre": "Drama",
      "year": 1960.0
    },
    {
      "title": "My Best Friend's Girl",
      "budget": 20000000,
      "revenue": 36620508,
      "vote_average": 5.4,
      "popularity": 17.145287,
      "genre": "Romance",
      "year": 2008.0
    },
    {
      "title": "Endless Love",
      "budget": 20000000,
      "revenue": 34077920,
      "vote_average": 6.7,
      "popularity": 27.256849,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Under the Rainbow",
      "budget": 20000000,
      "revenue": 2297493,
      "vote_average": 4.9,
      "popularity": 0.173964,
      "genre": "Comedy",
      "year": 1981.0
    },
    {
      "title": "Ladyhawke",
      "budget": 20000000,
      "revenue": 18432000,
      "vote_average": 6.8,
      "popularity": 14.370111,
      "genre": "Adventure",
      "year": 1985.0
    },
    {
      "title": "Simon Birch",
      "budget": 20000000,
      "revenue": 18253415,
      "vote_average": 6.5,
      "popularity": 11.090254,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Reign Over Me",
      "budget": 20000000,
      "revenue": 22222308,
      "vote_average": 7.1,
      "popularity": 20.82778,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Into the Wild",
      "budget": 15000000,
      "revenue": 56255142,
      "vote_average": 7.8,
      "popularity": 43.644978,
      "genre": "Adventure",
      "year": 2007.0
    },
    {
      "title": "School for Scoundrels",
      "budget": 20000000,
      "revenue": 17807569,
      "vote_average": 5.6,
      "popularity": 8.244324,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Silent Hill: Revelation 3D",
      "budget": 20000000,
      "revenue": 52302796,
      "vote_average": 5.0,
      "popularity": 23.292761,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "From Dusk Till Dawn",
      "budget": 19000000,
      "revenue": 25836616,
      "vote_average": 6.9,
      "popularity": 64.181668,
      "genre": "Horror",
      "year": 1996.0
    },
    {
      "title": "Kung Fu Hustle",
      "budget": 20000000,
      "revenue": 100914445,
      "vote_average": 7.2,
      "popularity": 13.658985,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "The Kite Runner",
      "budget": 20000000,
      "revenue": 73276047,
      "vote_average": 7.3,
      "popularity": 10.446722,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "21 Grams",
      "budget": 20000000,
      "revenue": 60427839,
      "vote_average": 7.2,
      "popularity": 32.243357,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Paparazzi",
      "budget": 20000000,
      "revenue": 16605763,
      "vote_average": 5.8,
      "popularity": 9.149089,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "A Guy Thing",
      "budget": 20000000,
      "revenue": 17432163,
      "vote_average": 5.3,
      "popularity": 5.596835,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Capitalism: A Love Story",
      "budget": 20000000,
      "revenue": 17436509,
      "vote_average": 7.0,
      "popularity": 10.50098,
      "genre": "Documentary",
      "year": 2009.0
    },
    {
      "title": "The Greatest Story Ever Told",
      "budget": 20000000,
      "revenue": 15473333,
      "vote_average": 6.5,
      "popularity": 3.011205,
      "genre": "Drama",
      "year": 1965.0
    },
    {
      "title": "Secret in Their Eyes",
      "budget": 19500000,
      "revenue": 34854990,
      "vote_average": 6.2,
      "popularity": 15.012237,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Disaster Movie",
      "budget": 25000000,
      "revenue": 14109284,
      "vote_average": 3.0,
      "popularity": 16.238961,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Armored",
      "budget": 20000000,
      "revenue": 22942221,
      "vote_average": 5.5,
      "popularity": 15.21229,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "The Man Who Knew Too Little",
      "budget": 20000000,
      "revenue": 13801755,
      "vote_average": 6.5,
      "popularity": 6.397042,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "What's Your Number?",
      "budget": 20000000,
      "revenue": 30426096,
      "vote_average": 6.2,
      "popularity": 19.220789,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Lockout",
      "budget": 20000000,
      "revenue": 32204030,
      "vote_average": 5.8,
      "popularity": 35.232278,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Crank: High Voltage",
      "budget": 20000000,
      "revenue": 34560577,
      "vote_average": 5.9,
      "popularity": 35.542809,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "One Night with the King",
      "budget": 20000000,
      "revenue": 13391174,
      "vote_average": 6.1,
      "popularity": 3.476925,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Quiet American",
      "budget": 30000000,
      "revenue": 27674124,
      "vote_average": 6.4,
      "popularity": 5.133744,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Weather Man",
      "budget": 20000000,
      "revenue": 12482775,
      "vote_average": 6.0,
      "popularity": 14.031377,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Undisputed",
      "budget": 20000000,
      "revenue": 12398628,
      "vote_average": 6.1,
      "popularity": 17.227376,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "12 Rounds",
      "budget": 20000000,
      "revenue": 17280326,
      "vote_average": 5.7,
      "popularity": 15.66135,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Let Me In",
      "budget": 20000000,
      "revenue": 24145613,
      "vote_average": 6.7,
      "popularity": 19.705311,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Triple 9",
      "budget": 20000000,
      "revenue": 12639297,
      "vote_average": 5.6,
      "popularity": 29.371987,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Deconstructing Harry",
      "budget": 20000000,
      "revenue": 10686841,
      "vote_average": 7.3,
      "popularity": 11.352693,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Burnt",
      "budget": 20000000,
      "revenue": 36606743,
      "vote_average": 6.3,
      "popularity": 30.477114,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Death Sentence",
      "budget": 20000000,
      "revenue": 16974459,
      "vote_average": 6.5,
      "popularity": 12.643703,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Code Name: The Cleaner",
      "budget": 20000000,
      "revenue": 10337477,
      "vote_average": 4.7,
      "popularity": 9.36146,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Connie and Carla",
      "budget": 20000000,
      "revenue": 11341016,
      "vote_average": 6.4,
      "popularity": 6.102663,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Sweet Charity",
      "budget": 8000000,
      "revenue": 20000000,
      "vote_average": 6.5,
      "popularity": 0.709143,
      "genre": "Comedy",
      "year": 1969.0
    },
    {
      "title": "Inherent Vice",
      "budget": 20000000,
      "revenue": 11110975,
      "vote_average": 6.5,
      "popularity": 45.742217,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Battle of the Year",
      "budget": 20000000,
      "revenue": 16549477,
      "vote_average": 5.9,
      "popularity": 8.237336,
      "genre": "Music",
      "year": 2013.0
    },
    {
      "title": "An American Carol",
      "budget": 20000000,
      "revenue": 7000000,
      "vote_average": 4.1,
      "popularity": 2.605374,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Machete Kills",
      "budget": 12000000,
      "revenue": 15008161,
      "vote_average": 5.3,
      "popularity": 29.072964,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Little Boy",
      "budget": 20000000,
      "revenue": 6420319,
      "vote_average": 7.0,
      "popularity": 12.232048,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "A Dangerous Method",
      "budget": 15000000,
      "revenue": 27462041,
      "vote_average": 6.2,
      "popularity": 27.133277,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "A Scanner Darkly",
      "budget": 8700000,
      "revenue": 7659918,
      "vote_average": 6.8,
      "popularity": 26.093043,
      "genre": "Animation",
      "year": 2006.0
    },
    {
      "title": "Alone in the Dark",
      "budget": 20000000,
      "revenue": 10442808,
      "vote_average": 3.1,
      "popularity": 9.292987,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Bandslam",
      "budget": 20000000,
      "revenue": 5210988,
      "vote_average": 5.4,
      "popularity": 7.716606,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "A Most Violent Year",
      "budget": 20000000,
      "revenue": 12007070,
      "vote_average": 6.5,
      "popularity": 37.629309,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "I'm Not There.",
      "budget": 20000000,
      "revenue": 4001121,
      "vote_average": 6.6,
      "popularity": 13.032308,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "The Cold Light of Day",
      "budget": 20000000,
      "revenue": 16863583,
      "vote_average": 4.8,
      "popularity": 15.131867,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "The Brothers Bloom",
      "budget": 20000000,
      "revenue": 5530764,
      "vote_average": 6.8,
      "popularity": 10.218307,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Princess Mononoke",
      "budget": 26500000,
      "revenue": 159375308,
      "vote_average": 8.2,
      "popularity": 60.732738,
      "genre": "Adventure",
      "year": 1997.0
    },
    {
      "title": "The Proposition",
      "budget": 2000000,
      "revenue": 5048693,
      "vote_average": 7.1,
      "popularity": 14.617944,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Marci X",
      "budget": 20000000,
      "revenue": 1675706,
      "vote_average": 3.3,
      "popularity": 5.65327,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Equilibrium",
      "budget": 20000000,
      "revenue": 5359645,
      "vote_average": 6.9,
      "popularity": 44.566609,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "The Children of Huang Shi",
      "budget": 40000000,
      "revenue": 7400000,
      "vote_average": 6.5,
      "popularity": 8.978408,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "By the Sea",
      "budget": 10000000,
      "revenue": 3727746,
      "vote_average": 5.4,
      "popularity": 11.267676,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Rapa Nui",
      "budget": 20000000,
      "revenue": 305070,
      "vote_average": 6.2,
      "popularity": 3.581906,
      "genre": "Adventure",
      "year": 1994.0
    },
    {
      "title": "Dylan Dog: Dead of Night",
      "budget": 20000000,
      "revenue": 4634062,
      "vote_average": 4.5,
      "popularity": 10.617236,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "The Tempest",
      "budget": 20000000,
      "revenue": 346594,
      "vote_average": 6.0,
      "popularity": 3.620537,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Frozen Ground",
      "budget": 27220000,
      "revenue": 5496951,
      "vote_average": 6.1,
      "popularity": 28.060472,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Dances with Wolves",
      "budget": 22000000,
      "revenue": 424208848,
      "vote_average": 7.6,
      "popularity": 45.707835,
      "genre": "Adventure",
      "year": 1990.0
    },
    {
      "title": "Bad Teacher",
      "budget": 20000000,
      "revenue": 216197492,
      "vote_average": 5.4,
      "popularity": 28.497242,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Sea of Love",
      "budget": 19000000,
      "revenue": 110879513,
      "vote_average": 6.7,
      "popularity": 11.47316,
      "genre": "Drama",
      "year": 1989.0
    },
    {
      "title": "A Cinderella Story",
      "budget": 19000000,
      "revenue": 70067909,
      "vote_average": 6.1,
      "popularity": 25.28132,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Scream",
      "budget": 14000000,
      "revenue": 173046663,
      "vote_average": 7.0,
      "popularity": 45.99611,
      "genre": "Crime",
      "year": 1996.0
    },
    {
      "title": "The Shining",
      "budget": 19000000,
      "revenue": 44017374,
      "vote_average": 8.1,
      "popularity": 78.699993,
      "genre": "Horror",
      "year": 1980.0
    },
    {
      "title": "Back to the Future",
      "budget": 19000000,
      "revenue": 381109762,
      "vote_average": 8.0,
      "popularity": 76.603233,
      "genre": "Adventure",
      "year": 1985.0
    },
    {
      "title": "House on Haunted Hill",
      "budget": 19000000,
      "revenue": 40846082,
      "vote_average": 5.5,
      "popularity": 13.664614,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "The Switch",
      "budget": 19000000,
      "revenue": 49830607,
      "vote_average": 5.9,
      "popularity": 27.494037,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Just Married",
      "budget": 18000000,
      "revenue": 101564935,
      "vote_average": 5.3,
      "popularity": 18.47518,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "The Devil's Double",
      "budget": 19100000,
      "revenue": 5728213,
      "vote_average": 6.5,
      "popularity": 10.559414,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Crazies",
      "budget": 20000000,
      "revenue": 54956140,
      "vote_average": 6.2,
      "popularity": 28.867568,
      "genre": "Mystery",
      "year": 2010.0
    },
    {
      "title": "Spirited Away",
      "budget": 15000000,
      "revenue": 274925095,
      "vote_average": 8.3,
      "popularity": 118.968562,
      "genre": "Fantasy",
      "year": 2001.0
    },
    {
      "title": "The Bounty",
      "budget": 25000000,
      "revenue": 8613462,
      "vote_average": 6.5,
      "popularity": 7.436491,
      "genre": "Action",
      "year": 1984.0
    },
    {
      "title": "Sex Drive",
      "budget": 19000000,
      "revenue": 18755936,
      "vote_average": 6.0,
      "popularity": 17.952817,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Leap Year",
      "budget": 19000000,
      "revenue": 29922472,
      "vote_average": 6.4,
      "popularity": 21.959742,
      "genre": "Romance",
      "year": 2010.0
    },
    {
      "title": "The Fall of the Roman Empire",
      "budget": 19000000,
      "revenue": 4750000,
      "vote_average": 6.0,
      "popularity": 4.229942,
      "genre": "Drama",
      "year": 1964.0
    },
    {
      "title": "Take Me Home Tonight",
      "budget": 19000000,
      "revenue": 6928068,
      "vote_average": 6.2,
      "popularity": 11.766564,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "The Nutcracker",
      "budget": 19000000,
      "revenue": 2119994,
      "vote_average": 5.6,
      "popularity": 0.068228,
      "genre": "Family",
      "year": 1993.0
    },
    {
      "title": "The Amityville Horror",
      "budget": 19000000,
      "revenue": 108047131,
      "vote_average": 6.0,
      "popularity": 30.205943,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Adaptation.",
      "budget": 19000000,
      "revenue": 32801173,
      "vote_average": 7.3,
      "popularity": 26.441669,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Land of the Dead",
      "budget": 15000000,
      "revenue": 46770602,
      "vote_average": 6.0,
      "popularity": 15.262492,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Fear and Loathing in Las Vegas",
      "budget": 18500000,
      "revenue": 10680275,
      "vote_average": 7.2,
      "popularity": 44.511363,
      "genre": "Adventure",
      "year": 1998.0
    },
    {
      "title": "The Invention of Lying",
      "budget": 18500000,
      "revenue": 31912793,
      "vote_average": 6.0,
      "popularity": 16.665841,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Neighbors",
      "budget": 18000000,
      "revenue": 268157400,
      "vote_average": 6.2,
      "popularity": 36.471231,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "The Mask",
      "budget": 23000000,
      "revenue": 351583407,
      "vote_average": 6.6,
      "popularity": 85.30318,
      "genre": "Romance",
      "year": 1994.0
    },
    {
      "title": "Big",
      "budget": 18000000,
      "revenue": 151668774,
      "vote_average": 6.9,
      "popularity": 20.716023,
      "genre": "Fantasy",
      "year": 1988.0
    },
    {
      "title": "Borat: Cultural Learnings of America for Make Benefit Glorious Nation of Kazakhstan",
      "budget": 18000000,
      "revenue": 261572744,
      "vote_average": 6.5,
      "popularity": 29.487784,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Legally Blonde",
      "budget": 18000000,
      "revenue": 141774679,
      "vote_average": 6.1,
      "popularity": 25.43954,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Star Trek III: The Search for Spock",
      "budget": 18000000,
      "revenue": 87000000,
      "vote_average": 6.4,
      "popularity": 15.314027,
      "genre": "Science Fiction",
      "year": 1984.0
    },
    {
      "title": "The Exorcism of Emily Rose",
      "budget": 19000000,
      "revenue": 144216468,
      "vote_average": 6.3,
      "popularity": 32.602868,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Deuce Bigalow: Male Gigolo",
      "budget": 17000000,
      "revenue": 65535067,
      "vote_average": 5.5,
      "popularity": 9.832326,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Left Behind",
      "budget": 16000000,
      "revenue": 19682924,
      "vote_average": 3.7,
      "popularity": 33.452469,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Barbershop 2:  Back in Business",
      "budget": 18000000,
      "revenue": 65070412,
      "vote_average": 5.6,
      "popularity": 6.501815,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Bad Santa",
      "budget": 23000000,
      "revenue": 76488889,
      "vote_average": 6.5,
      "popularity": 26.58873,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Austin Powers: International Man of Mystery",
      "budget": 16500000,
      "revenue": 67683989,
      "vote_average": 6.5,
      "popularity": 36.15716,
      "genre": "Science Fiction",
      "year": 1997.0
    },
    {
      "title": "My Big Fat Greek Wedding 2",
      "budget": 18000000,
      "revenue": 88923251,
      "vote_average": 5.5,
      "popularity": 16.027955,
      "genre": "Romance",
      "year": 2016.0
    },
    {
      "title": "Diary of a Wimpy Kid: Rodrick Rules",
      "budget": 21000000,
      "revenue": 72417394,
      "vote_average": 6.3,
      "popularity": 14.329891,
      "genre": "Family",
      "year": 2011.0
    },
    {
      "title": "Predator",
      "budget": 18000000,
      "revenue": 98235548,
      "vote_average": 7.3,
      "popularity": 50.009408,
      "genre": "Science Fiction",
      "year": 1987.0
    },
    {
      "title": "Amadeus",
      "budget": 18000000,
      "revenue": 51973029,
      "vote_average": 7.8,
      "popularity": 31.82675,
      "genre": "Drama",
      "year": 1984.0
    },
    {
      "title": "Mean Girls",
      "budget": 17000000,
      "revenue": 129042871,
      "vote_average": 6.9,
      "popularity": 36.423717,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Gosford Park",
      "budget": 19800000,
      "revenue": 87754044,
      "vote_average": 6.8,
      "popularity": 11.693272,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Peggy Sue Got Married",
      "budget": 18000000,
      "revenue": 41382841,
      "vote_average": 5.9,
      "popularity": 12.243887,
      "genre": "Comedy",
      "year": 1986.0
    },
    {
      "title": "Birdman",
      "budget": 18000000,
      "revenue": 103215094,
      "vote_average": 7.4,
      "popularity": 89.811154,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Blue Jasmine",
      "budget": 18000000,
      "revenue": 99206215,
      "vote_average": 7.0,
      "popularity": 34.694216,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "United 93",
      "budget": 15000000,
      "revenue": 76286096,
      "vote_average": 6.9,
      "popularity": 17.50138,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Honey",
      "budget": 18000000,
      "revenue": 62646763,
      "vote_average": 6.0,
      "popularity": 18.492655,
      "genre": "Romance",
      "year": 2003.0
    },
    {
      "title": "The Fog",
      "budget": 1000000,
      "revenue": 21378361,
      "vote_average": 6.4,
      "popularity": 14.518598,
      "genre": "Horror",
      "year": 1980.0
    },
    {
      "title": "Soul Surfer",
      "budget": 18000000,
      "revenue": 47088990,
      "vote_average": 6.9,
      "popularity": 19.234672,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Catch-22",
      "budget": 18000000,
      "revenue": 24911670,
      "vote_average": 6.7,
      "popularity": 4.504377,
      "genre": "War",
      "year": 1970.0
    },
    {
      "title": "Conan the Destroyer",
      "budget": 18000000,
      "revenue": 100000000,
      "vote_average": 5.8,
      "popularity": 18.379124,
      "genre": "Adventure",
      "year": 1984.0
    },
    {
      "title": "Raging Bull",
      "budget": 18000000,
      "revenue": 23000000,
      "vote_average": 7.7,
      "popularity": 35.524457,
      "genre": "Drama",
      "year": 1980.0
    },
    {
      "title": "Love Happens",
      "budget": 18000000,
      "revenue": 36133014,
      "vote_average": 5.6,
      "popularity": 13.472365,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "127 Hours",
      "budget": 18000000,
      "revenue": 35692920,
      "vote_average": 7.0,
      "popularity": 52.464877,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "Center Stage",
      "budget": 18000000,
      "revenue": 17200925,
      "vote_average": 6.8,
      "popularity": 6.961736,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Love the Coopers",
      "budget": 17000000,
      "revenue": 24000000,
      "vote_average": 5.4,
      "popularity": 9.191187,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Catch That Kid",
      "budget": 18000000,
      "revenue": 16702864,
      "vote_average": 4.9,
      "popularity": 4.492859,
      "genre": "Family",
      "year": 2004.0
    },
    {
      "title": "Steve Jobs",
      "budget": 30000000,
      "revenue": 34441873,
      "vote_average": 6.8,
      "popularity": 53.670525,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Legend of the Lone Ranger",
      "budget": 18000000,
      "revenue": 2945600,
      "vote_average": 3.7,
      "popularity": 11.725805,
      "genre": "Action",
      "year": 1981.0
    },
    {
      "title": "The Tailor of Panama",
      "budget": 21000000,
      "revenue": 28008462,
      "vote_average": 6.2,
      "popularity": 7.047975,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Blow Out",
      "budget": 18000000,
      "revenue": 12000000,
      "vote_average": 7.3,
      "popularity": 13.628601,
      "genre": "Drama",
      "year": 1981.0
    },
    {
      "title": "Getaway",
      "budget": 18000000,
      "revenue": 10501938,
      "vote_average": 4.9,
      "popularity": 16.520516,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "The Ice Storm",
      "budget": 18000000,
      "revenue": 8038061,
      "vote_average": 6.9,
      "popularity": 14.916264,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "And So It Goes",
      "budget": 18000000,
      "revenue": 25312387,
      "vote_average": 5.7,
      "popularity": 9.633711,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Nine 1\/2 Weeks",
      "budget": 17000000,
      "revenue": 6735922,
      "vote_average": 5.8,
      "popularity": 12.313143,
      "genre": "Drama",
      "year": 1986.0
    },
    {
      "title": "Dragonslayer",
      "budget": 18000000,
      "revenue": 14110013,
      "vote_average": 6.5,
      "popularity": 3.258422,
      "genre": "Fantasy",
      "year": 1981.0
    },
    {
      "title": "Ed Wood",
      "budget": 18000000,
      "revenue": 5887457,
      "vote_average": 7.3,
      "popularity": 24.548633,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "Labor Day",
      "budget": 18000000,
      "revenue": 20275812,
      "vote_average": 6.7,
      "popularity": 17.683563,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Mongol: The Rise of Genghis Khan",
      "budget": 18000000,
      "revenue": 26527510,
      "vote_average": 6.5,
      "popularity": 10.1449,
      "genre": "History",
      "year": 2007.0
    },
    {
      "title": "RockNRolla",
      "budget": 18000000,
      "revenue": 25739015,
      "vote_average": 6.9,
      "popularity": 31.887978,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Mao's Last Dancer",
      "budget": 25000000,
      "revenue": 20719451,
      "vote_average": 6.8,
      "popularity": 1.876811,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Midnight Special",
      "budget": 18000000,
      "revenue": 6212282,
      "vote_average": 6.2,
      "popularity": 32.717853,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "The Railway Man",
      "budget": 18000000,
      "revenue": 22309223,
      "vote_average": 6.7,
      "popularity": 13.916583,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Wraith",
      "budget": 2700000,
      "revenue": 3500000,
      "vote_average": 5.9,
      "popularity": 10.47644,
      "genre": "Romance",
      "year": 1986.0
    },
    {
      "title": "Salton Sea",
      "budget": 18000000,
      "revenue": 676698,
      "vote_average": 7.0,
      "popularity": 10.991281,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Metallica: Through the Never",
      "budget": 18000000,
      "revenue": 7972967,
      "vote_average": 6.7,
      "popularity": 7.871686,
      "genre": "Music",
      "year": 2013.0
    },
    {
      "title": "The Informers",
      "budget": 18000000,
      "revenue": 382174,
      "vote_average": 4.4,
      "popularity": 6.333869,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Carlos",
      "budget": 18000000,
      "revenue": 871279,
      "vote_average": 6.7,
      "popularity": 1.138383,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "Day of the Dead",
      "budget": 3500000,
      "revenue": 34000000,
      "vote_average": 6.9,
      "popularity": 18.025206,
      "genre": "Horror",
      "year": 1985.0
    },
    {
      "title": "Renaissance",
      "budget": 18000000,
      "revenue": 1831348,
      "vote_average": 6.7,
      "popularity": 9.244181,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Red Sonja",
      "budget": 17900000,
      "revenue": 6948633,
      "vote_average": 5.0,
      "popularity": 12.752463,
      "genre": "Adventure",
      "year": 1985.0
    },
    {
      "title": "Red Lights",
      "budget": 14000000,
      "revenue": 13551174,
      "vote_average": 6.0,
      "popularity": 22.748174,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "Superbad",
      "budget": 20000000,
      "revenue": 121463226,
      "vote_average": 7.0,
      "popularity": 33.436092,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Step Up 2: The Streets",
      "budget": 23000000,
      "revenue": 150816700,
      "vote_average": 6.5,
      "popularity": 28.973074,
      "genre": "Music",
      "year": 2008.0
    },
    {
      "title": "Hoodwinked!",
      "budget": 15000000,
      "revenue": 51053787,
      "vote_average": 5.9,
      "popularity": 23.980329,
      "genre": "Animation",
      "year": 2005.0
    },
    {
      "title": "Hotel Rwanda",
      "budget": 17500000,
      "revenue": 38000000,
      "vote_average": 7.5,
      "popularity": 28.60542,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Hitman",
      "budget": 24000000,
      "revenue": 99965753,
      "vote_average": 5.9,
      "popularity": 42.669304,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "Black Nativity",
      "budget": 17500000,
      "revenue": 7018189,
      "vote_average": 5.8,
      "popularity": 7.180403,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Prince",
      "budget": 18000000,
      "revenue": 266586800,
      "vote_average": 4.6,
      "popularity": 21.638673,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Aliens",
      "budget": 18500000,
      "revenue": 183316455,
      "vote_average": 7.7,
      "popularity": 67.66094,
      "genre": "Horror",
      "year": 1986.0
    },
    {
      "title": "My Fair Lady",
      "budget": 17000000,
      "revenue": 72070731,
      "vote_average": 7.4,
      "popularity": 20.786616,
      "genre": "Drama",
      "year": 1964.0
    },
    {
      "title": "I Know What You Did Last Summer",
      "budget": 17000000,
      "revenue": 125586134,
      "vote_average": 5.6,
      "popularity": 27.654472,
      "genre": "Horror",
      "year": 1997.0
    },
    {
      "title": "Let's Be Cops",
      "budget": 17000000,
      "revenue": 136621271,
      "vote_average": 6.4,
      "popularity": 70.668923,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Sideways",
      "budget": 16000000,
      "revenue": 109502303,
      "vote_average": 6.9,
      "popularity": 23.425431,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Beerfest",
      "budget": 17500000,
      "revenue": 19179969,
      "vote_average": 5.8,
      "popularity": 14.304444,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Halloween",
      "budget": 300000,
      "revenue": 70000000,
      "vote_average": 7.4,
      "popularity": 30.301307,
      "genre": "Horror",
      "year": 1978.0
    },
    {
      "title": "The Best Man Holiday",
      "budget": 17000000,
      "revenue": 71625195,
      "vote_average": 6.7,
      "popularity": 7.210095,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Smokin' Aces",
      "budget": 17000000,
      "revenue": 57103895,
      "vote_average": 6.4,
      "popularity": 23.491962,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Saw: The Final Chapter",
      "budget": 20000000,
      "revenue": 136150434,
      "vote_average": 5.8,
      "popularity": 36.133536,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "A Night at the Roxbury",
      "budget": 17000000,
      "revenue": 30331165,
      "vote_average": 5.9,
      "popularity": 12.709227,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Beastly",
      "budget": 17000000,
      "revenue": 43165571,
      "vote_average": 6.0,
      "popularity": 24.054062,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Hills Have Eyes",
      "budget": 15000000,
      "revenue": 69623713,
      "vote_average": 6.1,
      "popularity": 35.107857,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "ATL",
      "budget": 20000000,
      "revenue": 21170563,
      "vote_average": 6.0,
      "popularity": 5.422285,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Pitch Perfect",
      "budget": 17000000,
      "revenue": 115350426,
      "vote_average": 7.3,
      "popularity": 32.746486,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Summer Catch",
      "budget": 34000000,
      "revenue": 19693891,
      "vote_average": 4.8,
      "popularity": 3.960098,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Brooklyn's Finest",
      "budget": 17000000,
      "revenue": 29536299,
      "vote_average": 6.2,
      "popularity": 18.790102,
      "genre": "Crime",
      "year": 2009.0
    },
    {
      "title": "55 Days at Peking",
      "budget": 17000000,
      "revenue": 10000000,
      "vote_average": 6.3,
      "popularity": 3.321095,
      "genre": "Action",
      "year": 1963.0
    },
    {
      "title": "Evil Dead",
      "budget": 17000000,
      "revenue": 97542952,
      "vote_average": 6.4,
      "popularity": 33.912116,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "My Life in Ruins",
      "budget": 17000000,
      "revenue": 20455276,
      "vote_average": 5.6,
      "popularity": 5.787891,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "American Dreamz",
      "budget": 17000000,
      "revenue": 7314027,
      "vote_average": 4.9,
      "popularity": 7.864011,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Superman IV: The Quest for Peace",
      "budget": 17000000,
      "revenue": 19300000,
      "vote_average": 4.1,
      "popularity": 17.062117,
      "genre": "Action",
      "year": 1987.0
    },
    {
      "title": "Running Scared",
      "budget": 17000000,
      "revenue": 9500000,
      "vote_average": 7.0,
      "popularity": 19.311572,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Illusionist",
      "budget": 40000000,
      "revenue": 86915017,
      "vote_average": 7.1,
      "popularity": 36.960953,
      "genre": "Fantasy",
      "year": 2006.0
    },
    {
      "title": "Roar",
      "budget": 17000000,
      "revenue": 2000000,
      "vote_average": 5.6,
      "popularity": 1.15641,
      "genre": "Adventure",
      "year": 1981.0
    },
    {
      "title": "Veronica Guerin",
      "budget": 17000000,
      "revenue": 1569918,
      "vote_average": 6.8,
      "popularity": 9.583578,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Escobar: Paradise Lost",
      "budget": 17000000,
      "revenue": 3758328,
      "vote_average": 6.1,
      "popularity": 25.112567,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Southland Tales",
      "budget": 17000000,
      "revenue": 374743,
      "vote_average": 5.2,
      "popularity": 9.349386,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Damnation Alley",
      "budget": 17000000,
      "revenue": 8720000,
      "vote_average": 5.0,
      "popularity": 2.215261,
      "genre": "Action",
      "year": 1977.0
    },
    {
      "title": "The Apparition",
      "budget": 17000000,
      "revenue": 9627492,
      "vote_average": 4.5,
      "popularity": 6.385234,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "Fur: An Imaginary Portrait of Diane Arbus",
      "budget": 16800000,
      "revenue": 2281089,
      "vote_average": 5.8,
      "popularity": 4.358255,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Wall Street",
      "budget": 15000000,
      "revenue": 43848069,
      "vote_average": 7.0,
      "popularity": 24.898687,
      "genre": "Crime",
      "year": 1987.0
    },
    {
      "title": "Sense and Sensibility",
      "budget": 16500000,
      "revenue": 135000000,
      "vote_average": 7.2,
      "popularity": 20.898711,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "Becoming Jane",
      "budget": 16500000,
      "revenue": 37311672,
      "vote_average": 6.9,
      "popularity": 18.236284,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Sydney White",
      "budget": 16500000,
      "revenue": 13620075,
      "vote_average": 6.0,
      "popularity": 10.74648,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "House of Sand and Fog",
      "budget": 16500000,
      "revenue": 16942795,
      "vote_average": 7.0,
      "popularity": 12.102725,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Dead Poets Society",
      "budget": 16400000,
      "revenue": 235860116,
      "vote_average": 8.1,
      "popularity": 55.458584,
      "genre": "Drama",
      "year": 1989.0
    },
    {
      "title": "Dumb and Dumber",
      "budget": 16000000,
      "revenue": 247275374,
      "vote_average": 6.5,
      "popularity": 35.777067,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "When Harry Met Sally...",
      "budget": 16000000,
      "revenue": 92823546,
      "vote_average": 7.3,
      "popularity": 18.430419,
      "genre": "Comedy",
      "year": 1989.0
    },
    {
      "title": "The Verdict",
      "budget": 16000000,
      "revenue": 53977250,
      "vote_average": 7.4,
      "popularity": 7.980632,
      "genre": "Drama",
      "year": 1982.0
    },
    {
      "title": "Road Trip",
      "budget": 16000000,
      "revenue": 119754278,
      "vote_average": 5.9,
      "popularity": 14.759948,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "The Artist",
      "budget": 15000000,
      "revenue": 133432856,
      "vote_average": 7.3,
      "popularity": 29.943316,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Unborn",
      "budget": 16000000,
      "revenue": 76514050,
      "vote_average": 4.8,
      "popularity": 15.788784,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "Moonrise Kingdom",
      "budget": 16000000,
      "revenue": 68263166,
      "vote_average": 7.6,
      "popularity": 41.083914,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "The Young Messiah",
      "budget": 18500000,
      "revenue": 6490401,
      "vote_average": 6.4,
      "popularity": 1.884558,
      "genre": "Drama",
      "year": 2016.0
    },
    {
      "title": "Pan's Labyrinth",
      "budget": 19000000,
      "revenue": 83258226,
      "vote_average": 7.6,
      "popularity": 90.809408,
      "genre": "Fantasy",
      "year": 2006.0
    },
    {
      "title": "Baby Boy",
      "budget": 16000000,
      "revenue": 29381649,
      "vote_average": 7.4,
      "popularity": 7.854989,
      "genre": "Crime",
      "year": 2001.0
    },
    {
      "title": "The Roommate",
      "budget": 16000000,
      "revenue": 40492759,
      "vote_average": 5.3,
      "popularity": 11.807269,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "Joe Dirt",
      "budget": 17700000,
      "revenue": 30987695,
      "vote_average": 5.5,
      "popularity": 15.976335,
      "genre": "Mystery",
      "year": 2001.0
    },
    {
      "title": "Double Impact",
      "budget": 15000000,
      "revenue": 30102717,
      "vote_average": 5.3,
      "popularity": 10.484642,
      "genre": "Thriller",
      "year": 1991.0
    },
    {
      "title": "Hot Fuzz",
      "budget": 12000000,
      "revenue": 80573774,
      "vote_average": 7.4,
      "popularity": 38.623178,
      "genre": "Crime",
      "year": 2007.0
    },
    {
      "title": "The Women",
      "budget": 16000000,
      "revenue": 50007546,
      "vote_average": 4.6,
      "popularity": 8.8321,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Vicky Cristina Barcelona",
      "budget": 15000000,
      "revenue": 96408652,
      "vote_average": 6.7,
      "popularity": 32.758254,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Boys and Girls",
      "budget": 16000000,
      "revenue": 20627372,
      "vote_average": 5.4,
      "popularity": 9.119797,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Jennifer's Body",
      "budget": 16000000,
      "revenue": 31556061,
      "vote_average": 5.3,
      "popularity": 32.257414,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Drowning Mona",
      "budget": 16000000,
      "revenue": 15427192,
      "vote_average": 5.4,
      "popularity": 3.021835,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "My Stepmother is an Alien",
      "budget": 20000000,
      "revenue": 13854000,
      "vote_average": 5.3,
      "popularity": 9.455596,
      "genre": "Comedy",
      "year": 1988.0
    },
    {
      "title": "Philadelphia",
      "budget": 26000000,
      "revenue": 206678440,
      "vote_average": 7.6,
      "popularity": 44.301745,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "The Thirteenth Floor",
      "budget": 16000000,
      "revenue": 18564088,
      "vote_average": 6.8,
      "popularity": 19.890428,
      "genre": "Thriller",
      "year": 1999.0
    },
    {
      "title": "Detroit Rock City",
      "budget": 6500000,
      "revenue": 4217115,
      "vote_average": 6.7,
      "popularity": 5.700333,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Highlander",
      "budget": 16000000,
      "revenue": 5900000,
      "vote_average": 6.8,
      "popularity": 29.253833,
      "genre": "Adventure",
      "year": 1986.0
    },
    {
      "title": "Things We Lost in the Fire",
      "budget": 16000000,
      "revenue": 2849142,
      "vote_average": 6.7,
      "popularity": 8.842869,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Steel",
      "budget": 16000000,
      "revenue": 1686429,
      "vote_average": 4.3,
      "popularity": 2.848727,
      "genre": "Science Fiction",
      "year": 1997.0
    },
    {
      "title": "The Immigrant",
      "budget": 16000000,
      "revenue": 5867686,
      "vote_average": 6.2,
      "popularity": 13.832464,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Trance",
      "budget": 20000000,
      "revenue": 24261569,
      "vote_average": 6.5,
      "popularity": 38.802415,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Soul Plane",
      "budget": 16000000,
      "revenue": 14822346,
      "vote_average": 4.7,
      "popularity": 9.400404,
      "genre": "Romance",
      "year": 2004.0
    },
    {
      "title": "Welcome to the Sticks",
      "budget": 11000000,
      "revenue": 53191886,
      "vote_average": 6.8,
      "popularity": 18.923181,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Enter the Void",
      "budget": 13000000,
      "revenue": 754249,
      "vote_average": 7.2,
      "popularity": 20.39955,
      "genre": "Fantasy",
      "year": 2009.0
    },
    {
      "title": "Hachi: A Dog's Tale",
      "budget": 16000000,
      "revenue": 47801389,
      "vote_average": 7.7,
      "popularity": 43.217089,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "The Homesman",
      "budget": 16000000,
      "revenue": 3442853,
      "vote_average": 6.4,
      "popularity": 20.59148,
      "genre": "Western",
      "year": 2014.0
    },
    {
      "title": "Slow Burn",
      "budget": 15500000,
      "revenue": 1237615,
      "vote_average": 5.5,
      "popularity": 6.630856,
      "genre": "Mystery",
      "year": 2005.0
    },
    {
      "title": "Beverly Hills Cop",
      "budget": 15000000,
      "revenue": 316360478,
      "vote_average": 6.8,
      "popularity": 29.843818,
      "genre": "Action",
      "year": 1984.0
    },
    {
      "title": "Home Alone",
      "budget": 18000000,
      "revenue": 476684675,
      "vote_average": 7.1,
      "popularity": 2.186927,
      "genre": "Comedy",
      "year": 1990.0
    },
    {
      "title": "Tootsie",
      "budget": 21000000,
      "revenue": 177200000,
      "vote_average": 6.9,
      "popularity": 20.818567,
      "genre": "Comedy",
      "year": 1982.0
    },
    {
      "title": "Top Gun",
      "budget": 15000000,
      "revenue": 356830601,
      "vote_average": 6.7,
      "popularity": 58.900647,
      "genre": "Action",
      "year": 1986.0
    },
    {
      "title": "Crouching Tiger, Hidden Dragon",
      "budget": 17000000,
      "revenue": 213525736,
      "vote_average": 7.2,
      "popularity": 45.742254,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "American Beauty",
      "budget": 15000000,
      "revenue": 356296601,
      "vote_average": 7.9,
      "popularity": 80.878605,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "The King's Speech",
      "budget": 15000000,
      "revenue": 414211549,
      "vote_average": 7.6,
      "popularity": 54.053576,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Twins",
      "budget": 15000000,
      "revenue": 216614388,
      "vote_average": 5.7,
      "popularity": 17.638286,
      "genre": "Comedy",
      "year": 1988.0
    },
    {
      "title": "The Yellow Handkerchief",
      "budget": 15000000,
      "revenue": 317000,
      "vote_average": 6.4,
      "popularity": 3.803495,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Color Purple",
      "budget": 15000000,
      "revenue": 146292009,
      "vote_average": 7.7,
      "popularity": 17.571533,
      "genre": "Drama",
      "year": 1985.0
    },
    {
      "title": "Tidal Wave",
      "budget": 16000000,
      "revenue": 11301649,
      "vote_average": 6.5,
      "popularity": 4.628525,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "The Imitation Game",
      "budget": 14000000,
      "revenue": 233555708,
      "vote_average": 8.0,
      "popularity": 145.364591,
      "genre": "History",
      "year": 2014.0
    },
    {
      "title": "Coal Miner's Daughter",
      "budget": 15000000,
      "revenue": 67182787,
      "vote_average": 7.2,
      "popularity": 3.826685,
      "genre": "Drama",
      "year": 1980.0
    },
    {
      "title": "Diary of a Wimpy Kid",
      "budget": 15000000,
      "revenue": 75700498,
      "vote_average": 5.9,
      "popularity": 21.095489,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Mama",
      "budget": 15000000,
      "revenue": 146497771,
      "vote_average": 6.0,
      "popularity": 47.455148,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "National Lampoon's Vacation",
      "budget": 15000000,
      "revenue": 61399552,
      "vote_average": 7.1,
      "popularity": 22.838834,
      "genre": "Comedy",
      "year": 1983.0
    },
    {
      "title": "Bad Grandpa",
      "budget": 15000000,
      "revenue": 151831537,
      "vote_average": 6.0,
      "popularity": 27.165222,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "The Queen",
      "budget": 15000000,
      "revenue": 123384128,
      "vote_average": 6.8,
      "popularity": 19.113278,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Beetlejuice",
      "budget": 15000000,
      "revenue": 73326666,
      "vote_average": 7.1,
      "popularity": 58.553213,
      "genre": "Fantasy",
      "year": 1988.0
    },
    {
      "title": "Why Did I Get Married?",
      "budget": 15000000,
      "revenue": 55184721,
      "vote_average": 6.1,
      "popularity": 2.005111,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "The Woman in Black",
      "budget": 17000000,
      "revenue": 127730736,
      "vote_average": 6.1,
      "popularity": 43.675191,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "When a Stranger Calls",
      "budget": 15000000,
      "revenue": 66966987,
      "vote_average": 5.4,
      "popularity": 4.688212,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "Big Fat Liar",
      "budget": 15000000,
      "revenue": 52970014,
      "vote_average": 5.6,
      "popularity": 9.125594,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "The Deer Hunter",
      "budget": 15000000,
      "revenue": 50000000,
      "vote_average": 7.8,
      "popularity": 19.786392,
      "genre": "Drama",
      "year": 1978.0
    },
    {
      "title": "Wag the Dog",
      "budget": 15000000,
      "revenue": 64256513,
      "vote_average": 6.7,
      "popularity": 13.581966,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "The Lizzie McGuire Movie",
      "budget": 17000000,
      "revenue": 55534455,
      "vote_average": 5.7,
      "popularity": 11.927667,
      "genre": "Family",
      "year": 2003.0
    },
    {
      "title": "Snitch",
      "budget": 35000000,
      "revenue": 42930462,
      "vote_average": 5.8,
      "popularity": 30.556135,
      "genre": "Thriller",
      "year": 2013.0
    },
    {
      "title": "Krampus",
      "budget": 15000000,
      "revenue": 61548707,
      "vote_average": 5.9,
      "popularity": 31.565117,
      "genre": "Horror",
      "year": 2015.0
    },
    {
      "title": "The Faculty",
      "budget": 15000000,
      "revenue": 40283321,
      "vote_average": 6.2,
      "popularity": 21.535126,
      "genre": "Horror",
      "year": 1998.0
    },
    {
      "title": "Cop Land",
      "budget": 15000000,
      "revenue": 44862187,
      "vote_average": 6.6,
      "popularity": 19.284129,
      "genre": "Action",
      "year": 1997.0
    },
    {
      "title": "Not Another Teen Movie",
      "budget": 16000000,
      "revenue": 66468332,
      "vote_average": 5.5,
      "popularity": 23.423082,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "End of Watch",
      "budget": 7000000,
      "revenue": 48126384,
      "vote_average": 7.2,
      "popularity": 49.517264,
      "genre": "Crime",
      "year": 2012.0
    },
    {
      "title": "The Skulls",
      "budget": 15000000,
      "revenue": 35007180,
      "vote_average": 5.8,
      "popularity": 11.375032,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "The Theory of Everything",
      "budget": 15000000,
      "revenue": 123726688,
      "vote_average": 7.8,
      "popularity": 61.182331,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Where the Heart Is",
      "budget": 15000000,
      "revenue": 33771174,
      "vote_average": 6.9,
      "popularity": 6.857923,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Lawrence of Arabia",
      "budget": 15000000,
      "revenue": 69995385,
      "vote_average": 7.8,
      "popularity": 41.286336,
      "genre": "Adventure",
      "year": 1962.0
    },
    {
      "title": "Halloween II",
      "budget": 15000000,
      "revenue": 39421467,
      "vote_average": 5.1,
      "popularity": 12.929525,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "Wild",
      "budget": 15000000,
      "revenue": 52501541,
      "vote_average": 7.0,
      "popularity": 42.952942,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Last House on the Left",
      "budget": 15000000,
      "revenue": 32721635,
      "vote_average": 6.2,
      "popularity": 19.760383,
      "genre": "Crime",
      "year": 2009.0
    },
    {
      "title": "The Wedding Date",
      "budget": 15000000,
      "revenue": 47175038,
      "vote_average": 6.2,
      "popularity": 10.194097,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Halloween: Resurrection",
      "budget": 13000000,
      "revenue": 37664855,
      "vote_average": 4.5,
      "popularity": 11.045593,
      "genre": "Horror",
      "year": 2002.0
    },
    {
      "title": "The Princess Bride",
      "budget": 16000000,
      "revenue": 30857814,
      "vote_average": 7.6,
      "popularity": 44.533612,
      "genre": "Adventure",
      "year": 1987.0
    },
    {
      "title": "The Great Debaters",
      "budget": 15000000,
      "revenue": 30226144,
      "vote_average": 6.9,
      "popularity": 10.84158,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Drive",
      "budget": 15000000,
      "revenue": 78054825,
      "vote_average": 7.4,
      "popularity": 49.294864,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Confessions of a Teenage Drama Queen",
      "budget": 15000000,
      "revenue": 29331068,
      "vote_average": 5.1,
      "popularity": 7.424798,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Object of My Affection",
      "budget": 15000000,
      "revenue": 46905889,
      "vote_average": 5.6,
      "popularity": 5.164281,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "28 Weeks Later",
      "budget": 15000000,
      "revenue": 64238440,
      "vote_average": 6.5,
      "popularity": 34.759855,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "When the Game Stands Tall",
      "budget": 15000000,
      "revenue": 30127963,
      "vote_average": 6.3,
      "popularity": 7.297757,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Because of Winn-Dixie",
      "budget": 14000000,
      "revenue": 32645546,
      "vote_average": 6.1,
      "popularity": 3.334804,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Love & Basketball",
      "budget": 20000000,
      "revenue": 27728118,
      "vote_average": 7.4,
      "popularity": 2.027393,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "All About Steve",
      "budget": 15000000,
      "revenue": 40105542,
      "vote_average": 4.7,
      "popularity": 13.237835,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Craft",
      "budget": 15000000,
      "revenue": 24769466,
      "vote_average": 6.3,
      "popularity": 19.517239,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Match Point",
      "budget": 15000000,
      "revenue": 85306374,
      "vote_average": 7.3,
      "popularity": 30.669913,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Remains of the Day",
      "budget": 11500000,
      "revenue": 23237911,
      "vote_average": 7.5,
      "popularity": 15.355589,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "Boogie Nights",
      "budget": 15000000,
      "revenue": 43101594,
      "vote_average": 7.5,
      "popularity": 19.85579,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Flicka",
      "budget": 15000000,
      "revenue": 21000000,
      "vote_average": 6.1,
      "popularity": 3.043589,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Urban Legends: Final Cut",
      "budget": 14000000,
      "revenue": 38574362,
      "vote_average": 4.4,
      "popularity": 8.885017,
      "genre": "Horror",
      "year": 2000.0
    },
    {
      "title": "The Marine",
      "budget": 20000000,
      "revenue": 22165608,
      "vote_average": 5.0,
      "popularity": 7.679336,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Keanu",
      "budget": 15000000,
      "revenue": 20566327,
      "vote_average": 6.0,
      "popularity": 18.268009,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "Country Strong",
      "budget": 15000000,
      "revenue": 20529194,
      "vote_average": 5.9,
      "popularity": 7.809701,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Disturbing Behavior",
      "budget": 15000000,
      "revenue": 17507368,
      "vote_average": 5.5,
      "popularity": 9.378688,
      "genre": "Mystery",
      "year": 1998.0
    },
    {
      "title": "The Place Beyond the Pines",
      "budget": 15000000,
      "revenue": 35485608,
      "vote_average": 6.8,
      "popularity": 35.395129,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The November Man",
      "budget": 15000000,
      "revenue": 32556119,
      "vote_average": 6.0,
      "popularity": 45.317278,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "The Hurt Locker",
      "budget": 15000000,
      "revenue": 42000000,
      "vote_average": 7.2,
      "popularity": 47.006162,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Firestarter",
      "budget": 15000000,
      "revenue": 17080167,
      "vote_average": 5.9,
      "popularity": 11.379652,
      "genre": "Fantasy",
      "year": 1984.0
    },
    {
      "title": "Killing Them Softly",
      "budget": 15000000,
      "revenue": 37930465,
      "vote_average": 5.8,
      "popularity": 24.612603,
      "genre": "Crime",
      "year": 2012.0
    },
    {
      "title": "A Most Wanted Man",
      "budget": 15000000,
      "revenue": 31554855,
      "vote_average": 6.5,
      "popularity": 26.708193,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "U2 3D",
      "budget": 15000000,
      "revenue": 22730842,
      "vote_average": 6.7,
      "popularity": 0.335195,
      "genre": "Music",
      "year": 2007.0
    },
    {
      "title": "Highlander: Endgame",
      "budget": 25000000,
      "revenue": 15843608,
      "vote_average": 4.4,
      "popularity": 11.782725,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "One Day",
      "budget": 15000000,
      "revenue": 59389433,
      "vote_average": 7.0,
      "popularity": 16.629173,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Whip It",
      "budget": 15000000,
      "revenue": 16633035,
      "vote_average": 6.7,
      "popularity": 20.05902,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Knockaround Guys",
      "budget": 15000000,
      "revenue": 12000000,
      "vote_average": 5.9,
      "popularity": 8.113634,
      "genre": "Crime",
      "year": 2001.0
    },
    {
      "title": "The Man with the Iron Fists",
      "budget": 15000000,
      "revenue": 15608545,
      "vote_average": 5.2,
      "popularity": 17.672021,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Home Fries",
      "budget": 15000000,
      "revenue": 10443316,
      "vote_average": 4.8,
      "popularity": 3.033471,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Raise Your Voice",
      "budget": 15000000,
      "revenue": 14867514,
      "vote_average": 6.0,
      "popularity": 10.9071,
      "genre": "Music",
      "year": 2004.0
    },
    {
      "title": "The Big Lebowski",
      "budget": 15000000,
      "revenue": 46189568,
      "vote_average": 7.8,
      "popularity": 49.230089,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Black Snake Moan",
      "budget": 15000000,
      "revenue": 10903846,
      "vote_average": 6.6,
      "popularity": 11.429607,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Dark Blue",
      "budget": 15000000,
      "revenue": 9237470,
      "vote_average": 6.5,
      "popularity": 6.373316,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "A Mighty Heart",
      "budget": 16000000,
      "revenue": 18928871,
      "vote_average": 6.7,
      "popularity": 9.717392,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Whatever It Takes",
      "budget": 15000000,
      "revenue": 9902115,
      "vote_average": 5.0,
      "popularity": 8.074807,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Boat Trip",
      "budget": 20000000,
      "revenue": 8586376,
      "vote_average": 4.7,
      "popularity": 7.034752,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "In Bruges",
      "budget": 15000000,
      "revenue": 34533783,
      "vote_average": 7.4,
      "popularity": 25.329493,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "The Rocker",
      "budget": 15000000,
      "revenue": 8762890,
      "vote_average": 5.6,
      "popularity": 13.832376,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Post Grad",
      "budget": 15000000,
      "revenue": 6405245,
      "vote_average": 5.0,
      "popularity": 7.446069,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Promised Land",
      "budget": 15000000,
      "revenue": 8138788,
      "vote_average": 6.0,
      "popularity": 13.568302,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Whatever Works",
      "budget": 15000000,
      "revenue": 35097815,
      "vote_average": 6.8,
      "popularity": 21.857387,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The In Crowd",
      "budget": 15000000,
      "revenue": 5217498,
      "vote_average": 4.7,
      "popularity": 0.249245,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "The Three Burials of Melquiades Estrada",
      "budget": 15000000,
      "revenue": 12036149,
      "vote_average": 7.0,
      "popularity": 12.163832,
      "genre": "Adventure",
      "year": 2005.0
    },
    {
      "title": "Kiss Kiss Bang Bang",
      "budget": 15000000,
      "revenue": 15785148,
      "vote_average": 7.2,
      "popularity": 32.690038,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Idle Hands",
      "budget": 25000000,
      "revenue": 4152230,
      "vote_average": 6.1,
      "popularity": 8.583217,
      "genre": "Thriller",
      "year": 1999.0
    },
    {
      "title": "Mulholland Drive",
      "budget": 15000000,
      "revenue": 20117339,
      "vote_average": 7.6,
      "popularity": 31.60985,
      "genre": "Thriller",
      "year": 2001.0
    },
    {
      "title": "Never Let Me Go",
      "budget": 15000000,
      "revenue": 9455232,
      "vote_average": 6.8,
      "popularity": 30.983397,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Transsiberian",
      "budget": 15000000,
      "revenue": 5926410,
      "vote_average": 6.5,
      "popularity": 11.428903,
      "genre": "Thriller",
      "year": 2008.0
    },
    {
      "title": "Funny Games",
      "budget": 15000000,
      "revenue": 7938872,
      "vote_average": 6.3,
      "popularity": 15.175289,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "Metropolis",
      "budget": 92620000,
      "revenue": 650422,
      "vote_average": 8.0,
      "popularity": 32.351527,
      "genre": "Drama",
      "year": 1927.0
    },
    {
      "title": "District B13",
      "budget": 12000000,
      "revenue": 9584131,
      "vote_average": 6.5,
      "popularity": 17.493735,
      "genre": "Action",
      "year": 2004.0
    },
    {
      "title": "Things to Do in Denver When You're Dead",
      "budget": 8000000,
      "revenue": 529766,
      "vote_average": 6.7,
      "popularity": 6.932221,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "The Assassin",
      "budget": 15000000,
      "revenue": 632542,
      "vote_average": 6.6,
      "popularity": 8.142166,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Ong Bak 2",
      "budget": 8500000,
      "revenue": 8936663,
      "vote_average": 6.0,
      "popularity": 9.029489,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Centurion",
      "budget": 12000000,
      "revenue": 6814789,
      "vote_average": 5.9,
      "popularity": 22.708647,
      "genre": "Adventure",
      "year": 2010.0
    },
    {
      "title": "The Midnight Meat Train",
      "budget": 15000000,
      "revenue": 3533227,
      "vote_average": 6.0,
      "popularity": 19.913961,
      "genre": "Mystery",
      "year": 2008.0
    },
    {
      "title": "Khumba",
      "budget": 20000000,
      "revenue": 27187375,
      "vote_average": 5.8,
      "popularity": 6.459787,
      "genre": "Animation",
      "year": 2013.0
    },
    {
      "title": "Groundhog Day",
      "budget": 14600000,
      "revenue": 70906973,
      "vote_average": 7.4,
      "popularity": 52.744331,
      "genre": "Romance",
      "year": 1993.0
    },
    {
      "title": "Magic Mike XXL",
      "budget": 14800000,
      "revenue": 122513057,
      "vote_average": 6.3,
      "popularity": 29.660993,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Romeo + Juliet",
      "budget": 14500000,
      "revenue": 147298761,
      "vote_average": 6.7,
      "popularity": 41.493042,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Sarah's Key",
      "budget": 10000000,
      "revenue": 17511906,
      "vote_average": 7.2,
      "popularity": 10.072199,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Unforgiven",
      "budget": 14000000,
      "revenue": 159157447,
      "vote_average": 7.7,
      "popularity": 37.380435,
      "genre": "Western",
      "year": 1992.0
    },
    {
      "title": "Manderlay",
      "budget": 14200000,
      "revenue": 674918,
      "vote_average": 6.9,
      "popularity": 7.05145,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Slumdog Millionaire",
      "budget": 15000000,
      "revenue": 377910544,
      "vote_average": 7.6,
      "popularity": 59.258969,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Fatal Attraction",
      "budget": 14000000,
      "revenue": 320145693,
      "vote_average": 6.6,
      "popularity": 16.742972,
      "genre": "Drama",
      "year": 1987.0
    },
    {
      "title": "Pretty Woman",
      "budget": 14000000,
      "revenue": 463000000,
      "vote_average": 7.0,
      "popularity": 45.473484,
      "genre": "Romance",
      "year": 1990.0
    },
    {
      "title": "Born on the Fourth of July",
      "budget": 14000000,
      "revenue": 161001698,
      "vote_average": 6.7,
      "popularity": 25.949277,
      "genre": "Drama",
      "year": 1989.0
    },
    {
      "title": "Cool Runnings",
      "budget": 14000000,
      "revenue": 154864401,
      "vote_average": 6.8,
      "popularity": 22.409117,
      "genre": "Comedy",
      "year": 1993.0
    },
    {
      "title": "My Bloody Valentine",
      "budget": 15000000,
      "revenue": 100734718,
      "vote_average": 5.3,
      "popularity": 13.706357,
      "genre": "Mystery",
      "year": 2009.0
    },
    {
      "title": "Stomp the Yard",
      "budget": 13000000,
      "revenue": 75511123,
      "vote_average": 6.1,
      "popularity": 6.92205,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "The Spy Who Loved Me",
      "budget": 14000000,
      "revenue": 185438673,
      "vote_average": 6.6,
      "popularity": 27.17347,
      "genre": "Adventure",
      "year": 1977.0
    },
    {
      "title": "Urban Legend",
      "budget": 14000000,
      "revenue": 72527595,
      "vote_average": 5.6,
      "popularity": 12.159009,
      "genre": "Horror",
      "year": 1998.0
    },
    {
      "title": "White Fang",
      "budget": 14000000,
      "revenue": 34793160,
      "vote_average": 6.5,
      "popularity": 13.13724,
      "genre": "Action",
      "year": 1991.0
    },
    {
      "title": "The Iron Lady",
      "budget": 13000000,
      "revenue": 114956699,
      "vote_average": 6.2,
      "popularity": 23.3784,
      "genre": "History",
      "year": 2011.0
    },
    {
      "title": "Poetic Justice",
      "budget": 14000000,
      "revenue": 27515786,
      "vote_average": 6.9,
      "popularity": 3.650857,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "All About the Benjamins",
      "budget": 14000000,
      "revenue": 25482931,
      "vote_average": 5.8,
      "popularity": 5.102258,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Vampire in Brooklyn",
      "budget": 14000000,
      "revenue": 19800000,
      "vote_average": 4.5,
      "popularity": 6.772615,
      "genre": "Comedy",
      "year": 1995.0
    },
    {
      "title": "Exorcist II: The Heretic",
      "budget": 14000000,
      "revenue": 30749142,
      "vote_average": 4.5,
      "popularity": 11.543363,
      "genre": "Horror",
      "year": 1977.0
    },
    {
      "title": "A Perfect Getaway",
      "budget": 14000000,
      "revenue": 22852638,
      "vote_average": 6.2,
      "popularity": 20.792603,
      "genre": "Thriller",
      "year": 2009.0
    },
    {
      "title": "Our Family Wedding",
      "budget": 14000000,
      "revenue": 21409028,
      "vote_average": 5.7,
      "popularity": 6.733485,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Tea with Mussolini",
      "budget": 12000000,
      "revenue": 21001563,
      "vote_average": 5.8,
      "popularity": 2.238646,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "I Think I Love My Wife",
      "budget": 11000000,
      "revenue": 13196245,
      "vote_average": 5.0,
      "popularity": 4.536745,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Jason X",
      "budget": 11000000,
      "revenue": 16951798,
      "vote_average": 4.5,
      "popularity": 11.220643,
      "genre": "Horror",
      "year": 2001.0
    },
    {
      "title": "Head Over Heels",
      "budget": 14000000,
      "revenue": 10424470,
      "vote_average": 5.3,
      "popularity": 4.66723,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Fun Size",
      "budget": 14000000,
      "revenue": 11417362,
      "vote_average": 5.5,
      "popularity": 7.487843,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "The Diving Bell and the Butterfly",
      "budget": 14000000,
      "revenue": 19777647,
      "vote_average": 7.4,
      "popularity": 13.65494,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Little Children",
      "budget": 26000000,
      "revenue": 14821658,
      "vote_average": 6.9,
      "popularity": 11.942862,
      "genre": "Romance",
      "year": 2006.0
    },
    {
      "title": "Gossip",
      "budget": 14000000,
      "revenue": 5108820,
      "vote_average": 5.5,
      "popularity": 5.833687,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Jefferson in Paris",
      "budget": 14000000,
      "revenue": 2474000,
      "vote_average": 5.2,
      "popularity": 0.900442,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "Flipped",
      "budget": 14000000,
      "revenue": 1755212,
      "vote_average": 7.4,
      "popularity": 24.210698,
      "genre": "Romance",
      "year": 2010.0
    },
    {
      "title": "Brokeback Mountain",
      "budget": 14000000,
      "revenue": 178043761,
      "vote_average": 7.5,
      "popularity": 44.135568,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Far from Heaven",
      "budget": 13500000,
      "revenue": 29027914,
      "vote_average": 6.9,
      "popularity": 9.982885,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Hot Tub Time Machine 2",
      "budget": 14000000,
      "revenue": 12314651,
      "vote_average": 5.0,
      "popularity": 16.618874,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Quills",
      "budget": 13500000,
      "revenue": 7060876,
      "vote_average": 6.8,
      "popularity": 7.261196,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Seven Psychopaths",
      "budget": 15000000,
      "revenue": 19422261,
      "vote_average": 6.7,
      "popularity": 32.306455,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Downfall",
      "budget": 18339750,
      "revenue": 92180910,
      "vote_average": 7.7,
      "popularity": 32.445895,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "The Sea Inside",
      "budget": 12806000,
      "revenue": 38535221,
      "vote_average": 7.2,
      "popularity": 17.363739,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Under the Skin",
      "budget": 13300000,
      "revenue": 5380251,
      "vote_average": 6.0,
      "popularity": 29.782161,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Good Morning, Vietnam",
      "budget": 13000000,
      "revenue": 123922370,
      "vote_average": 7.1,
      "popularity": 18.362333,
      "genre": "Comedy",
      "year": 1987.0
    },
    {
      "title": "The Last Godfather",
      "budget": 13400000,
      "revenue": 16700000,
      "vote_average": 4.7,
      "popularity": 0.680753,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Justin Bieber: Never Say Never",
      "budget": 13000000,
      "revenue": 98441954,
      "vote_average": 4.8,
      "popularity": 6.735922,
      "genre": "Documentary",
      "year": 2011.0
    },
    {
      "title": "Black Swan",
      "budget": 13000000,
      "revenue": 327803731,
      "vote_average": 7.3,
      "popularity": 91.285683,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Godfather: Part II",
      "budget": 13000000,
      "revenue": 47542841,
      "vote_average": 8.3,
      "popularity": 105.792936,
      "genre": "Drama",
      "year": 1974.0
    },
    {
      "title": "Save the Last Dance",
      "budget": 13000000,
      "revenue": 91038276,
      "vote_average": 6.3,
      "popularity": 9.969624,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "A Nightmare on Elm Street 4: The Dream Master",
      "budget": 7000000,
      "revenue": 72500000,
      "vote_average": 5.8,
      "popularity": 17.113408,
      "genre": "Horror",
      "year": 1988.0
    },
    {
      "title": "Miracles from Heaven",
      "budget": 16000000,
      "revenue": 77000000,
      "vote_average": 6.7,
      "popularity": 10.248439,
      "genre": "Drama",
      "year": 2016.0
    },
    {
      "title": "Dude, Where\u2019s My Car?",
      "budget": 13000000,
      "revenue": 73180723,
      "vote_average": 5.2,
      "popularity": 25.316146,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Young Guns",
      "budget": 13000000,
      "revenue": 44726644,
      "vote_average": 6.6,
      "popularity": 9.499325,
      "genre": "Crime",
      "year": 1988.0
    },
    {
      "title": "St. Vincent",
      "budget": 13000000,
      "revenue": 54837234,
      "vote_average": 7.1,
      "popularity": 43.791745,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "About Last Night",
      "budget": 12500000,
      "revenue": 49002684,
      "vote_average": 6.0,
      "popularity": 11.828068,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "10 Things I Hate About You",
      "budget": 16000000,
      "revenue": 53478166,
      "vote_average": 7.3,
      "popularity": 54.550275,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Shallows",
      "budget": 17000000,
      "revenue": 119100758,
      "vote_average": 6.2,
      "popularity": 60.829621,
      "genre": "Horror",
      "year": 2016.0
    },
    {
      "title": "The Butterfly Effect",
      "budget": 13000000,
      "revenue": 96060858,
      "vote_average": 7.3,
      "popularity": 73.307513,
      "genre": "Science Fiction",
      "year": 2004.0
    },
    {
      "title": "Baby Geniuses",
      "budget": 12000000,
      "revenue": 36450736,
      "vote_average": 3.3,
      "popularity": 4.580081,
      "genre": "Science Fiction",
      "year": 1999.0
    },
    {
      "title": "The Big Hit",
      "budget": 13000000,
      "revenue": 27007143,
      "vote_average": 6.1,
      "popularity": 6.425528,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "Child's Play 2",
      "budget": 13000000,
      "revenue": 35763605,
      "vote_average": 5.8,
      "popularity": 16.681567,
      "genre": "Drama",
      "year": 1990.0
    },
    {
      "title": "No Good Deed",
      "budget": 13200000,
      "revenue": 53830415,
      "vote_average": 5.6,
      "popularity": 24.656068,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "The Mist",
      "budget": 18000000,
      "revenue": 57096190,
      "vote_average": 6.7,
      "popularity": 37.104353,
      "genre": "Science Fiction",
      "year": 2007.0
    },
    {
      "title": "Ex Machina",
      "budget": 15000000,
      "revenue": 36869414,
      "vote_average": 7.6,
      "popularity": 95.130041,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Being John Malkovich",
      "budget": 13000000,
      "revenue": 22863596,
      "vote_average": 7.3,
      "popularity": 27.546914,
      "genre": "Fantasy",
      "year": 1999.0
    },
    {
      "title": "Earth to Echo",
      "budget": 13000000,
      "revenue": 45300000,
      "vote_average": 5.7,
      "popularity": 17.371327,
      "genre": "Family",
      "year": 2014.0
    },
    {
      "title": "Crazy\/Beautiful",
      "budget": 13000000,
      "revenue": 16929123,
      "vote_average": 6.6,
      "popularity": 6.130096,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Letters from Iwo Jima",
      "budget": 19000000,
      "revenue": 68673228,
      "vote_average": 7.2,
      "popularity": 24.47248,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Astronaut Farmer",
      "budget": 13000000,
      "revenue": 11130889,
      "vote_average": 6.2,
      "popularity": 6.764437,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Woo",
      "budget": 13000000,
      "revenue": 8026971,
      "vote_average": 5.5,
      "popularity": 1.750054,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Room",
      "budget": 6000000,
      "revenue": 35401758,
      "vote_average": 8.1,
      "popularity": 66.11334,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Serial Mom",
      "budget": 13000000,
      "revenue": 7820688,
      "vote_average": 6.4,
      "popularity": 6.170139,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "Dick",
      "budget": 13000000,
      "revenue": 27500000,
      "vote_average": 5.7,
      "popularity": 4.742537,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "54",
      "budget": 13000000,
      "revenue": 16757163,
      "vote_average": 5.5,
      "popularity": 11.880899,
      "genre": "Music",
      "year": 1998.0
    },
    {
      "title": "21 & Over",
      "budget": 13000000,
      "revenue": 48065672,
      "vote_average": 5.7,
      "popularity": 35.522027,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Paris, je t'aime",
      "budget": 13000000,
      "revenue": 4857367,
      "vote_average": 6.8,
      "popularity": 10.573191,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Admission",
      "budget": 13000000,
      "revenue": 18000000,
      "vote_average": 5.4,
      "popularity": 17.632446,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Chloe",
      "budget": 15000000,
      "revenue": 8459458,
      "vote_average": 5.9,
      "popularity": 26.373864,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Faithful",
      "budget": 13000000,
      "revenue": 9789900,
      "vote_average": 4.8,
      "popularity": 1.647335,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Find Me Guilty",
      "budget": 13000000,
      "revenue": 2636637,
      "vote_average": 6.5,
      "popularity": 12.321302,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Perks of Being a Wallflower",
      "budget": 13000000,
      "revenue": 33400000,
      "vote_average": 7.7,
      "popularity": 43.444135,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Excessive Force",
      "budget": 3000000,
      "revenue": 1200000,
      "vote_average": 4.5,
      "popularity": 1.279106,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Infamous",
      "budget": 13000000,
      "revenue": 1151330,
      "vote_average": 6.4,
      "popularity": 3.680896,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Vatican Tapes",
      "budget": 13000000,
      "revenue": 1784763,
      "vote_average": 4.6,
      "popularity": 10.475368,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Attack the Block",
      "budget": 14350531,
      "revenue": 3964682,
      "vote_average": 6.3,
      "popularity": 30.952377,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "In the Land of Blood and Honey",
      "budget": 10000000,
      "revenue": 303877,
      "vote_average": 5.8,
      "popularity": 4.267466,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Call",
      "budget": 13000000,
      "revenue": 68572378,
      "vote_average": 6.6,
      "popularity": 34.532418,
      "genre": "Crime",
      "year": 2013.0
    },
    {
      "title": "I Love You Phillip Morris",
      "budget": 13000000,
      "revenue": 10652035,
      "vote_average": 6.4,
      "popularity": 19.664699,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Quest for Fire",
      "budget": 12000000,
      "revenue": 55260558,
      "vote_average": 7.1,
      "popularity": 6.537986,
      "genre": "Adventure",
      "year": 1981.0
    },
    {
      "title": "Antwone Fisher",
      "budget": 12500000,
      "revenue": 23367586,
      "vote_average": 6.7,
      "popularity": 13.349012,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "True Romance",
      "budget": 12500000,
      "revenue": 12281551,
      "vote_average": 7.5,
      "popularity": 35.268557,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Glengarry Glen Ross",
      "budget": 12500000,
      "revenue": 10725228,
      "vote_average": 7.5,
      "popularity": 13.939054,
      "genre": "Crime",
      "year": 1992.0
    },
    {
      "title": "Sorority Row",
      "budget": 12500000,
      "revenue": 27206120,
      "vote_average": 5.4,
      "popularity": 8.780512,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "Lars and the Real Girl",
      "budget": 12000000,
      "revenue": 11293663,
      "vote_average": 7.1,
      "popularity": 15.817096,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "The Boy in the Striped Pyjamas",
      "budget": 12500000,
      "revenue": 20416563,
      "vote_average": 7.7,
      "popularity": 34.821223,
      "genre": "War",
      "year": 2008.0
    },
    {
      "title": "Dancer in the Dark",
      "budget": 12800000,
      "revenue": 40031879,
      "vote_average": 7.6,
      "popularity": 22.022228,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "The Funeral",
      "budget": 12500000,
      "revenue": 1227324,
      "vote_average": 7.3,
      "popularity": 2.950618,
      "genre": "Crime",
      "year": 1996.0
    },
    {
      "title": "Solitary Man",
      "budget": 15000000,
      "revenue": 5024782,
      "vote_average": 5.8,
      "popularity": 7.497306,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Machete",
      "budget": 20000000,
      "revenue": 31327899,
      "vote_average": 6.3,
      "popularity": 26.396191,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Casino Jack",
      "budget": 12500000,
      "revenue": 1083683,
      "vote_average": 6.0,
      "popularity": 6.546037,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "The Land Before Time",
      "budget": 12300000,
      "revenue": 84460846,
      "vote_average": 7.0,
      "popularity": 28.670193,
      "genre": "Animation",
      "year": 1988.0
    },
    {
      "title": "The Perfect Game",
      "budget": 12500000,
      "revenue": 3878993,
      "vote_average": 6.3,
      "popularity": 0.903529,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Exorcist",
      "budget": 8000000,
      "revenue": 441306145,
      "vote_average": 7.5,
      "popularity": 47.584643,
      "genre": "Drama",
      "year": 1973.0
    },
    {
      "title": "Jaws",
      "budget": 7000000,
      "revenue": 470654000,
      "vote_average": 7.5,
      "popularity": 50.152327,
      "genre": "Horror",
      "year": 1975.0
    },
    {
      "title": "American Pie",
      "budget": 11000000,
      "revenue": 235483004,
      "vote_average": 6.4,
      "popularity": 60.767168,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Ernest & Celestine",
      "budget": 12516654,
      "revenue": 8109160,
      "vote_average": 7.6,
      "popularity": 11.103202,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "The Golden Child",
      "budget": 25000000,
      "revenue": 79817939,
      "vote_average": 5.6,
      "popularity": 15.26213,
      "genre": "Action",
      "year": 1986.0
    },
    {
      "title": "Think Like a Man",
      "budget": 12000000,
      "revenue": 96070507,
      "vote_average": 6.9,
      "popularity": 6.035152,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Barbershop",
      "budget": 12000000,
      "revenue": 75781642,
      "vote_average": 6.2,
      "popularity": 10.297189,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Star Trek II: The Wrath of Khan",
      "budget": 12000000,
      "revenue": 96800000,
      "vote_average": 7.3,
      "popularity": 22.434102,
      "genre": "Action",
      "year": 1982.0
    },
    {
      "title": "Ace Ventura: Pet Detective",
      "budget": 15000000,
      "revenue": 107217396,
      "vote_average": 6.4,
      "popularity": 41.249004,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "WarGames",
      "budget": 12000000,
      "revenue": 79567667,
      "vote_average": 7.0,
      "popularity": 23.161754,
      "genre": "Thriller",
      "year": 1983.0
    },
    {
      "title": "Witness",
      "budget": 12000000,
      "revenue": 68706993,
      "vote_average": 7.0,
      "popularity": 19.195399,
      "genre": "Crime",
      "year": 1985.0
    },
    {
      "title": "Act of Valor",
      "budget": 12000000,
      "revenue": 81272766,
      "vote_average": 6.3,
      "popularity": 21.958055,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Step Up",
      "budget": 12000000,
      "revenue": 114194847,
      "vote_average": 6.7,
      "popularity": 45.477802,
      "genre": "Music",
      "year": 2006.0
    },
    {
      "title": "Jackie Brown",
      "budget": 12000000,
      "revenue": 39673162,
      "vote_average": 7.3,
      "popularity": 40.631671,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Harold & Kumar Escape from Guantanamo Bay",
      "budget": 12000000,
      "revenue": 43493123,
      "vote_average": 6.2,
      "popularity": 26.219598,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Chronicle",
      "budget": 15000000,
      "revenue": 145000000,
      "vote_average": 6.6,
      "popularity": 64.504747,
      "genre": "Science Fiction",
      "year": 2012.0
    },
    {
      "title": "Yentl",
      "budget": 12000000,
      "revenue": 30400000,
      "vote_average": 6.2,
      "popularity": 3.389249,
      "genre": "Music",
      "year": 1983.0
    },
    {
      "title": "Time Bandits",
      "budget": 5000000,
      "revenue": 42365581,
      "vote_average": 6.6,
      "popularity": 14.779537,
      "genre": "Family",
      "year": 1981.0
    },
    {
      "title": "Crossroads",
      "budget": 12000000,
      "revenue": 61141030,
      "vote_average": 4.7,
      "popularity": 6.703319,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Project X",
      "budget": 12000000,
      "revenue": 100000000,
      "vote_average": 6.5,
      "popularity": 49.070321,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Patton",
      "budget": 12000000,
      "revenue": 89800000,
      "vote_average": 7.3,
      "popularity": 21.933822,
      "genre": "Drama",
      "year": 1970.0
    },
    {
      "title": "One Hour Photo",
      "budget": 12000000,
      "revenue": 52223306,
      "vote_average": 6.6,
      "popularity": 20.624896,
      "genre": "Horror",
      "year": 2002.0
    },
    {
      "title": "Quarantine",
      "budget": 12000000,
      "revenue": 40855419,
      "vote_average": 5.5,
      "popularity": 8.083995,
      "genre": "Horror",
      "year": 2008.0
    },
    {
      "title": "The Eye",
      "budget": 12000000,
      "revenue": 56309766,
      "vote_average": 5.5,
      "popularity": 11.135734,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Johnson Family Vacation",
      "budget": 12000000,
      "revenue": 31179516,
      "vote_average": 4.7,
      "popularity": 4.623609,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "How High",
      "budget": 12000000,
      "revenue": 31155435,
      "vote_average": 6.3,
      "popularity": 11.510281,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Frida",
      "budget": 12000000,
      "revenue": 56298474,
      "vote_average": 7.3,
      "popularity": 18.422327,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Katy Perry: Part of Me",
      "budget": 12000000,
      "revenue": 32726956,
      "vote_average": 6.5,
      "popularity": 8.410688,
      "genre": "Documentary",
      "year": 2012.0
    },
    {
      "title": "The Fault in Our Stars",
      "budget": 12000000,
      "revenue": 307166834,
      "vote_average": 7.6,
      "popularity": 74.358971,
      "genre": "Romance",
      "year": 2014.0
    },
    {
      "title": "Rounders",
      "budget": 12000000,
      "revenue": 22921898,
      "vote_average": 6.9,
      "popularity": 18.422008,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Prophecy",
      "budget": 12000000,
      "revenue": 54000000,
      "vote_average": 5.4,
      "popularity": 8.61659,
      "genre": "Horror",
      "year": 1979.0
    },
    {
      "title": "Stir of Echoes",
      "budget": 12000000,
      "revenue": 21133087,
      "vote_average": 6.5,
      "popularity": 6.044161,
      "genre": "Horror",
      "year": 1999.0
    },
    {
      "title": "Philomena",
      "budget": 12000000,
      "revenue": 100129872,
      "vote_average": 7.4,
      "popularity": 29.019504,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Aquamarine",
      "budget": 12000000,
      "revenue": 23006849,
      "vote_average": 5.8,
      "popularity": 16.931846,
      "genre": "Fantasy",
      "year": 2006.0
    },
    {
      "title": "Paper Towns",
      "budget": 12000000,
      "revenue": 85512300,
      "vote_average": 6.1,
      "popularity": 64.610671,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Nebraska",
      "budget": 12000000,
      "revenue": 17654912,
      "vote_average": 7.4,
      "popularity": 29.223881,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Max Keeble's Big Move",
      "budget": 12000000,
      "revenue": 17292381,
      "vote_average": 5.4,
      "popularity": 1.081822,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Young Adult",
      "budget": 12000000,
      "revenue": 22939027,
      "vote_average": 5.6,
      "popularity": 16.183746,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Crank",
      "budget": 12000000,
      "revenue": 42931041,
      "vote_average": 6.6,
      "popularity": 47.992817,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Living Out Loud",
      "budget": 12000000,
      "revenue": 12902790,
      "vote_average": 5.3,
      "popularity": 0.700792,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Das Boot",
      "budget": 14000000,
      "revenue": 85000000,
      "vote_average": 7.9,
      "popularity": 26.967494,
      "genre": "Action",
      "year": 1981.0
    },
    {
      "title": "Arbitrage",
      "budget": 12000000,
      "revenue": 35485056,
      "vote_average": 6.1,
      "popularity": 16.40512,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Project Almanac",
      "budget": 12000000,
      "revenue": 32248241,
      "vote_average": 6.4,
      "popularity": 32.940597,
      "genre": "Science Fiction",
      "year": 2015.0
    },
    {
      "title": "Fortress",
      "budget": 8000000,
      "revenue": 6739141,
      "vote_average": 5.7,
      "popularity": 8.708229,
      "genre": "Action",
      "year": 1992.0
    },
    {
      "title": "For Your Consideration",
      "budget": 12000000,
      "revenue": 5542025,
      "vote_average": 5.9,
      "popularity": 4.330428,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Running with Scissors",
      "budget": 12000000,
      "revenue": 6754898,
      "vote_average": 5.8,
      "popularity": 4.770195,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "From Justin to Kelly",
      "budget": 12000000,
      "revenue": 4922166,
      "vote_average": 3.0,
      "popularity": 1.623338,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Girl 6",
      "budget": 12000000,
      "revenue": 4939939,
      "vote_average": 5.7,
      "popularity": 2.993939,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Two Lovers",
      "budget": 12000000,
      "revenue": 3148182,
      "vote_average": 6.6,
      "popularity": 8.290636,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Host",
      "budget": 11000000,
      "revenue": 88489643,
      "vote_average": 6.7,
      "popularity": 27.65527,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "The Great Beauty",
      "budget": 12400000,
      "revenue": 8371085,
      "vote_average": 7.3,
      "popularity": 32.523573,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Stoker",
      "budget": 12000000,
      "revenue": 12077441,
      "vote_average": 6.5,
      "popularity": 27.322212,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "2046",
      "budget": 12000000,
      "revenue": 19271312,
      "vote_average": 6.9,
      "popularity": 12.664787,
      "genre": "Fantasy",
      "year": 2004.0
    },
    {
      "title": "Ondine",
      "budget": 12000000,
      "revenue": 1644755,
      "vote_average": 6.5,
      "popularity": 5.841285,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Brother",
      "budget": 12000000,
      "revenue": 15250000,
      "vote_average": 6.8,
      "popularity": 5.327714,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "City of Life and Death",
      "budget": 12000000,
      "revenue": 10652498,
      "vote_average": 7.6,
      "popularity": 4.793348,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Legend of a Rabbit",
      "budget": 19000000,
      "revenue": 2570000,
      "vote_average": 3.0,
      "popularity": 0.738652,
      "genre": "Animation",
      "year": 2011.0
    },
    {
      "title": "Space Battleship Yamato",
      "budget": 12000000,
      "revenue": 11212294,
      "vote_average": 6.3,
      "popularity": 5.158067,
      "genre": "Science Fiction",
      "year": 2010.0
    },
    {
      "title": "Heaven is for Real",
      "budget": 12000000,
      "revenue": 101332962,
      "vote_average": 6.0,
      "popularity": 11.150261,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Snatch",
      "budget": 10000000,
      "revenue": 83557872,
      "vote_average": 7.7,
      "popularity": 53.595686,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "Pet Sematary",
      "budget": 11500000,
      "revenue": 57469467,
      "vote_average": 6.4,
      "popularity": 20.747994,
      "genre": "Drama",
      "year": 1989.0
    },
    {
      "title": "Gremlins",
      "budget": 11000000,
      "revenue": 153083102,
      "vote_average": 6.9,
      "popularity": 45.072136,
      "genre": "Fantasy",
      "year": 1984.0
    },
    {
      "title": "Star Wars",
      "budget": 11000000,
      "revenue": 775398007,
      "vote_average": 8.1,
      "popularity": 126.393695,
      "genre": "Adventure",
      "year": 1977.0
    },
    {
      "title": "Dirty Grandpa",
      "budget": 11500000,
      "revenue": 94073028,
      "vote_average": 5.7,
      "popularity": 56.805781,
      "genre": "Comedy",
      "year": 2016.0
    },
    {
      "title": "Doctor Zhivago",
      "budget": 11000000,
      "revenue": 111858363,
      "vote_average": 7.4,
      "popularity": 12.854853,
      "genre": "Drama",
      "year": 1965.0
    },
    {
      "title": "The Fighter",
      "budget": 25000000,
      "revenue": 93617009,
      "vote_average": 7.2,
      "popularity": 31.019381,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Jackass Number Two",
      "budget": 11000000,
      "revenue": 72778712,
      "vote_average": 6.4,
      "popularity": 11.227087,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "My Cousin Vinny",
      "budget": 11000000,
      "revenue": 64088552,
      "vote_average": 7.3,
      "popularity": 19.231507,
      "genre": "Comedy",
      "year": 1992.0
    },
    {
      "title": "If I Stay",
      "budget": 11000000,
      "revenue": 78874843,
      "vote_average": 7.3,
      "popularity": 31.162838,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Major League",
      "budget": 11000000,
      "revenue": 49797148,
      "vote_average": 6.6,
      "popularity": 7.559192,
      "genre": "Comedy",
      "year": 1989.0
    },
    {
      "title": "Phone Booth",
      "budget": 13000000,
      "revenue": 97837138,
      "vote_average": 6.7,
      "popularity": 38.018085,
      "genre": "Thriller",
      "year": 2002.0
    },
    {
      "title": "A Walk to Remember",
      "budget": 11000000,
      "revenue": 41227069,
      "vote_average": 7.5,
      "popularity": 33.283554,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Dead Man Walking",
      "budget": 11000000,
      "revenue": 39363635,
      "vote_average": 7.3,
      "popularity": 15.864928,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "Cruel Intentions",
      "budget": 10500000,
      "revenue": 75902208,
      "vote_average": 6.6,
      "popularity": 23.449703,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Saw VI",
      "budget": 11000000,
      "revenue": 68233629,
      "vote_average": 6.0,
      "popularity": 31.900899,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "History of the World: Part I",
      "budget": 11000000,
      "revenue": 31672907,
      "vote_average": 6.5,
      "popularity": 14.282314,
      "genre": "Comedy",
      "year": 1981.0
    },
    {
      "title": "The Secret Life of Bees",
      "budget": 11000000,
      "revenue": 38105395,
      "vote_average": 7.4,
      "popularity": 7.645979,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Corky Romano",
      "budget": 11000000,
      "revenue": 23978402,
      "vote_average": 4.1,
      "popularity": 3.495758,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Raising Cain",
      "budget": 12000000,
      "revenue": 37170057,
      "vote_average": 5.9,
      "popularity": 7.558959,
      "genre": "Drama",
      "year": 1992.0
    },
    {
      "title": "Invaders from Mars",
      "budget": 12000000,
      "revenue": 4884663,
      "vote_average": 5.5,
      "popularity": 4.234269,
      "genre": "Science Fiction",
      "year": 1986.0
    },
    {
      "title": "Brooklyn",
      "budget": 11000000,
      "revenue": 62076141,
      "vote_average": 7.2,
      "popularity": 39.337949,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Barry Lyndon",
      "budget": 11000000,
      "revenue": 20000000,
      "vote_average": 7.7,
      "popularity": 29.543331,
      "genre": "Drama",
      "year": 1975.0
    },
    {
      "title": "Out Cold",
      "budget": 24000000,
      "revenue": 14782676,
      "vote_average": 5.8,
      "popularity": 4.12064,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The Ladies Man",
      "budget": 24000000,
      "revenue": 13700000,
      "vote_average": 5.7,
      "popularity": 2.259537,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Quartet",
      "budget": 11000000,
      "revenue": 59520298,
      "vote_average": 6.3,
      "popularity": 7.722021,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Tomcats",
      "budget": 11000000,
      "revenue": 23430766,
      "vote_average": 4.9,
      "popularity": 7.063053,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Frailty",
      "budget": 11000000,
      "revenue": 13110448,
      "vote_average": 7.0,
      "popularity": 16.003958,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Woman in Gold",
      "budget": 11000000,
      "revenue": 61619773,
      "vote_average": 7.3,
      "popularity": 21.204929,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Slackers",
      "budget": 14000000,
      "revenue": 6413915,
      "vote_average": 5.4,
      "popularity": 9.371811,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "What's Eating Gilbert Grape",
      "budget": 11000000,
      "revenue": 30000000,
      "vote_average": 7.5,
      "popularity": 33.282794,
      "genre": "Romance",
      "year": 1993.0
    },
    {
      "title": "The Visual Bible: The Gospel of John",
      "budget": 10000000,
      "revenue": 4069090,
      "vote_average": 8.2,
      "popularity": 3.208172,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "The Perez Family",
      "budget": 11000000,
      "revenue": 2832826,
      "vote_average": 6.6,
      "popularity": 1.187671,
      "genre": "Comedy",
      "year": 1995.0
    },
    {
      "title": "Inside Llewyn Davis",
      "budget": 11000000,
      "revenue": 32935319,
      "vote_average": 7.2,
      "popularity": 36.319205,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Return to the Blue Lagoon",
      "budget": 11000000,
      "revenue": 2807854,
      "vote_average": 5.1,
      "popularity": 9.705589,
      "genre": "Drama",
      "year": 1991.0
    },
    {
      "title": "The Molly Maguires",
      "budget": 11000000,
      "revenue": 2200000,
      "vote_average": 5.9,
      "popularity": 1.396985,
      "genre": "Drama",
      "year": 1970.0
    },
    {
      "title": "Saw V",
      "budget": 10800000,
      "revenue": 113857533,
      "vote_average": 5.9,
      "popularity": 32.943848,
      "genre": "Horror",
      "year": 2008.0
    },
    {
      "title": "Kabhi Alvida Naa Kehna",
      "budget": 7400000,
      "revenue": 17000000,
      "vote_average": 6.1,
      "popularity": 3.246903,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "An Ideal Husband",
      "budget": 14000000,
      "revenue": 18535191,
      "vote_average": 6.3,
      "popularity": 4.519523,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "2001: A Space Odyssey",
      "budget": 10500000,
      "revenue": 68700000,
      "vote_average": 7.9,
      "popularity": 86.201184,
      "genre": "Science Fiction",
      "year": 1968.0
    },
    {
      "title": "E.T. the Extra-Terrestrial",
      "budget": 10500000,
      "revenue": 792910554,
      "vote_average": 7.3,
      "popularity": 56.105798,
      "genre": "Science Fiction",
      "year": 1982.0
    },
    {
      "title": "In the Land of Women",
      "budget": 10000000,
      "revenue": 17500000,
      "vote_average": 5.8,
      "popularity": 12.792446,
      "genre": "Romance",
      "year": 2007.0
    },
    {
      "title": "There Goes My Baby",
      "budget": 10500000,
      "revenue": 123509,
      "vote_average": 8.5,
      "popularity": 0.037073,
      "genre": "Drama",
      "year": 1994.0
    },
    {
      "title": "For Greater Glory - The True Story of Cristiada",
      "budget": 12000000,
      "revenue": 9622846,
      "vote_average": 6.4,
      "popularity": 5.759545,
      "genre": "History",
      "year": 2012.0
    },
    {
      "title": "Good Will Hunting",
      "budget": 10000000,
      "revenue": 225933435,
      "vote_average": 7.9,
      "popularity": 43.734886,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Saw III",
      "budget": 10000000,
      "revenue": 163876815,
      "vote_average": 6.1,
      "popularity": 33.124871,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "Stripes",
      "budget": 10000000,
      "revenue": 85300000,
      "vote_average": 6.5,
      "popularity": 10.892398,
      "genre": "Action",
      "year": 1981.0
    },
    {
      "title": "Bring It On",
      "budget": 28000000,
      "revenue": 90449929,
      "vote_average": 5.8,
      "popularity": 14.754281,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "The Purge: Election Year",
      "budget": 10000000,
      "revenue": 118587880,
      "vote_average": 6.1,
      "popularity": 53.727146,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "She's All That",
      "budget": 10000000,
      "revenue": 103166989,
      "vote_average": 5.7,
      "popularity": 8.9876,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Saw IV",
      "budget": 10000000,
      "revenue": 139352633,
      "vote_average": 5.9,
      "popularity": 29.244768,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "White Noise",
      "budget": 10000000,
      "revenue": 91196419,
      "vote_average": 5.6,
      "popularity": 14.447723,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Madea's Family Reunion",
      "budget": 6000000,
      "revenue": 57231524,
      "vote_average": 6.0,
      "popularity": 5.882208,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The Color of Money",
      "budget": 13800000,
      "revenue": 52293982,
      "vote_average": 6.7,
      "popularity": 17.3393,
      "genre": "Drama",
      "year": 1986.0
    },
    {
      "title": "The Longest Day",
      "budget": 10000000,
      "revenue": 50100000,
      "vote_average": 7.2,
      "popularity": 19.524972,
      "genre": "Action",
      "year": 1962.0
    },
    {
      "title": "The Mighty Ducks",
      "budget": 10000000,
      "revenue": 50752337,
      "vote_average": 6.4,
      "popularity": 8.932837,
      "genre": "Comedy",
      "year": 1992.0
    },
    {
      "title": "The Grudge",
      "budget": 10000000,
      "revenue": 183474602,
      "vote_average": 5.8,
      "popularity": 35.695442,
      "genre": "Horror",
      "year": 2004.0
    },
    {
      "title": "Happy Gilmore",
      "budget": 12000000,
      "revenue": 41205099,
      "vote_average": 6.5,
      "popularity": 26.598884,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Jeepers Creepers",
      "budget": 10000000,
      "revenue": 59217789,
      "vote_average": 6.1,
      "popularity": 23.316208,
      "genre": "Horror",
      "year": 2001.0
    },
    {
      "title": "Bill & Ted's Excellent Adventure",
      "budget": 10000000,
      "revenue": 40485039,
      "vote_average": 6.7,
      "popularity": 25.929893,
      "genre": "Adventure",
      "year": 1989.0
    },
    {
      "title": "Oliver!",
      "budget": 10000000,
      "revenue": 37402877,
      "vote_average": 7.0,
      "popularity": 8.305998,
      "genre": "Drama",
      "year": 1968.0
    },
    {
      "title": "The Best Exotic Marigold Hotel",
      "budget": 10000000,
      "revenue": 136836156,
      "vote_average": 6.9,
      "popularity": 21.258991,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Recess: School's Out",
      "budget": 10000000,
      "revenue": 44460850,
      "vote_average": 6.6,
      "popularity": 5.699058,
      "genre": "Science Fiction",
      "year": 2001.0
    },
    {
      "title": "Mad Max Beyond Thunderdome",
      "budget": 12305523,
      "revenue": 36230219,
      "vote_average": 5.9,
      "popularity": 36.582038,
      "genre": "Action",
      "year": 1985.0
    },
    {
      "title": "Commando",
      "budget": 10000000,
      "revenue": 57500000,
      "vote_average": 6.4,
      "popularity": 34.224204,
      "genre": "Action",
      "year": 1985.0
    },
    {
      "title": "The Boy",
      "budget": 10000000,
      "revenue": 64188367,
      "vote_average": 5.8,
      "popularity": 38.179483,
      "genre": "Horror",
      "year": 2016.0
    },
    {
      "title": "Devil",
      "budget": 10000000,
      "revenue": 33583175,
      "vote_average": 5.8,
      "popularity": 30.934688,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "Friday After Next",
      "budget": 20000000,
      "revenue": 33526835,
      "vote_average": 6.0,
      "popularity": 7.499639,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Insidious: Chapter 3",
      "budget": 10000000,
      "revenue": 104303851,
      "vote_average": 6.2,
      "popularity": 45.946524,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "The Last Dragon",
      "budget": 10000000,
      "revenue": 25754284,
      "vote_average": 6.4,
      "popularity": 4.928777,
      "genre": "Action",
      "year": 1985.0
    },
    {
      "title": "The Lawnmower Man",
      "budget": 10000000,
      "revenue": 32101000,
      "vote_average": 5.4,
      "popularity": 10.125029,
      "genre": "Horror",
      "year": 1992.0
    },
    {
      "title": "Nick and Norah's Infinite Playlist",
      "budget": 9000000,
      "revenue": 32973937,
      "vote_average": 6.4,
      "popularity": 20.452449,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Dogma",
      "budget": 10000000,
      "revenue": 30652890,
      "vote_average": 6.8,
      "popularity": 14.543435,
      "genre": "Fantasy",
      "year": 1999.0
    },
    {
      "title": "Twilight Zone: The Movie",
      "budget": 10000000,
      "revenue": 29450919,
      "vote_average": 6.2,
      "popularity": 12.902975,
      "genre": "Drama",
      "year": 1983.0
    },
    {
      "title": "Road House",
      "budget": 15000000,
      "revenue": 30050028,
      "vote_average": 6.3,
      "popularity": 6.216203,
      "genre": "Action",
      "year": 1989.0
    },
    {
      "title": "A Low Down Dirty Shame",
      "budget": 10000000,
      "revenue": 29392418,
      "vote_average": 6.0,
      "popularity": 3.290639,
      "genre": "Action",
      "year": 1994.0
    },
    {
      "title": "Swimfan",
      "budget": 8500000,
      "revenue": 34411240,
      "vote_average": 5.0,
      "popularity": 4.844451,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Employee of the Month",
      "budget": 12000000,
      "revenue": 38368909,
      "vote_average": 5.3,
      "popularity": 9.559737,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Can't Hardly Wait",
      "budget": 10000000,
      "revenue": 25605015,
      "vote_average": 6.1,
      "popularity": 11.350382,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "The Outsiders",
      "budget": 10000000,
      "revenue": 33697647,
      "vote_average": 6.9,
      "popularity": 13.455373,
      "genre": "Crime",
      "year": 1983.0
    },
    {
      "title": "Pete's Dragon",
      "budget": 65000000,
      "revenue": 143695338,
      "vote_average": 6.2,
      "popularity": 31.974359,
      "genre": "Adventure",
      "year": 2016.0
    },
    {
      "title": "The Dead Zone",
      "budget": 10000000,
      "revenue": 20766616,
      "vote_average": 6.9,
      "popularity": 16.78512,
      "genre": "Horror",
      "year": 1983.0
    },
    {
      "title": "Sinister 2",
      "budget": 10000000,
      "revenue": 52882018,
      "vote_average": 5.4,
      "popularity": 26.090495,
      "genre": "Horror",
      "year": 2015.0
    },
    {
      "title": "Sparkle",
      "budget": 14000000,
      "revenue": 24637469,
      "vote_average": 5.8,
      "popularity": 2.698185,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "The Fourth Kind",
      "budget": 10000000,
      "revenue": 42333295,
      "vote_average": 5.8,
      "popularity": 22.888173,
      "genre": "Mystery",
      "year": 2009.0
    },
    {
      "title": "Rushmore",
      "budget": 9000000,
      "revenue": 17096053,
      "vote_average": 7.5,
      "popularity": 18.289303,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Skyline",
      "budget": 10000000,
      "revenue": 66821036,
      "vote_average": 4.7,
      "popularity": 26.268209,
      "genre": "Science Fiction",
      "year": 2010.0
    },
    {
      "title": "The Second Best Exotic Marigold Hotel",
      "budget": 10000000,
      "revenue": 85978266,
      "vote_average": 6.3,
      "popularity": 17.592299,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Mo' Better Blues",
      "budget": 10000000,
      "revenue": 16153593,
      "vote_average": 6.3,
      "popularity": 3.079862,
      "genre": "Drama",
      "year": 1990.0
    },
    {
      "title": "Tremors",
      "budget": 11000000,
      "revenue": 48572000,
      "vote_average": 6.6,
      "popularity": 32.579697,
      "genre": "Action",
      "year": 1990.0
    },
    {
      "title": "Wrong Turn",
      "budget": 12600000,
      "revenue": 28650575,
      "vote_average": 6.0,
      "popularity": 33.555764,
      "genre": "Horror",
      "year": 2003.0
    },
    {
      "title": "The Long Riders",
      "budget": 10000000,
      "revenue": 15795189,
      "vote_average": 6.6,
      "popularity": 2.959547,
      "genre": "Western",
      "year": 1980.0
    },
    {
      "title": "The Corruptor",
      "budget": 25000000,
      "revenue": 15156200,
      "vote_average": 6.0,
      "popularity": 4.068107,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Mud",
      "budget": 10000000,
      "revenue": 21587700,
      "vote_average": 7.0,
      "popularity": 17.663353,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Reno 911!: Miami",
      "budget": 10000000,
      "revenue": 20342161,
      "vote_average": 5.6,
      "popularity": 4.207456,
      "genre": "Action",
      "year": 2007.0
    },
    {
      "title": "My Week with Marilyn",
      "budget": 6400000,
      "revenue": 35057696,
      "vote_average": 6.6,
      "popularity": 21.006078,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Matador",
      "budget": 10000000,
      "revenue": 17297244,
      "vote_average": 6.2,
      "popularity": 5.647538,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "The Gift",
      "budget": 5000000,
      "revenue": 58978653,
      "vote_average": 6.7,
      "popularity": 27.247013,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Office Space",
      "budget": 10000000,
      "revenue": 12827813,
      "vote_average": 7.4,
      "popularity": 18.366362,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Drop Dead Gorgeous",
      "budget": 10000000,
      "revenue": 10571408,
      "vote_average": 6.4,
      "popularity": 6.736274,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Big Eyes",
      "budget": 10000000,
      "revenue": 28883511,
      "vote_average": 6.8,
      "popularity": 28.570174,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Very Bad Things",
      "budget": 30000000,
      "revenue": 9898412,
      "vote_average": 6.2,
      "popularity": 5.671691,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Body Double",
      "budget": 10000000,
      "revenue": 8801940,
      "vote_average": 6.4,
      "popularity": 9.525626,
      "genre": "Crime",
      "year": 1984.0
    },
    {
      "title": "MacGruber",
      "budget": 10000000,
      "revenue": 6110000,
      "vote_average": 5.1,
      "popularity": 14.038512,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "Movie 43",
      "budget": 6000000,
      "revenue": 32438988,
      "vote_average": 4.4,
      "popularity": 35.350303,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Seeking a Friend for the End of the World",
      "budget": 10000000,
      "revenue": 9636289,
      "vote_average": 6.3,
      "popularity": 30.863082,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "American History X",
      "budget": 20000000,
      "revenue": 23875127,
      "vote_average": 8.2,
      "popularity": 73.567232,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "The Red Violin",
      "budget": 18000000,
      "revenue": 9495408,
      "vote_average": 7.3,
      "popularity": 6.18869,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Bad Words",
      "budget": 9500000,
      "revenue": 7800000,
      "vote_average": 6.4,
      "popularity": 14.105392,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Run, Fatboy, Run",
      "budget": 10000000,
      "revenue": 33000000,
      "vote_average": 6.2,
      "popularity": 14.905357,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Heartbeeps",
      "budget": 10000000,
      "revenue": 2154696,
      "vote_average": 3.8,
      "popularity": 0.518056,
      "genre": "Comedy",
      "year": 1981.0
    },
    {
      "title": "Black or White",
      "budget": 9000000,
      "revenue": 21571189,
      "vote_average": 6.5,
      "popularity": 12.172131,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Rescue Dawn",
      "budget": 10000000,
      "revenue": 7177143,
      "vote_average": 6.9,
      "popularity": 17.078656,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "Danny Collins",
      "budget": 10000000,
      "revenue": 10835752,
      "vote_average": 6.6,
      "popularity": 16.318608,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "Jeff, Who Lives at Home",
      "budget": 10000000,
      "revenue": 4417580,
      "vote_average": 6.1,
      "popularity": 10.409155,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Romeo Is Bleeding",
      "budget": 11500000,
      "revenue": 3275585,
      "vote_average": 5.7,
      "popularity": 4.850402,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "The Limey",
      "budget": 10000000,
      "revenue": 3193102,
      "vote_average": 6.6,
      "popularity": 8.902102,
      "genre": "Action",
      "year": 1999.0
    },
    {
      "title": "Crash",
      "budget": 6500000,
      "revenue": 98410061,
      "vote_average": 7.2,
      "popularity": 28.223163,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "The House of Mirth",
      "budget": 10000000,
      "revenue": 5164404,
      "vote_average": 6.4,
      "popularity": 3.007816,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "The Forest",
      "budget": 10000000,
      "revenue": 40055439,
      "vote_average": 4.8,
      "popularity": 19.865989,
      "genre": "Horror",
      "year": 2016.0
    },
    {
      "title": "Sphinx",
      "budget": 14000000,
      "revenue": 439564,
      "vote_average": 6.0,
      "popularity": 0.310513,
      "genre": "Adventure",
      "year": 1981.0
    },
    {
      "title": "While We're Young",
      "budget": 10000000,
      "revenue": 7587485,
      "vote_average": 5.8,
      "popularity": 19.263477,
      "genre": "Comedy",
      "year": 2015.0
    },
    {
      "title": "A Better Life",
      "budget": 10000000,
      "revenue": 1759252,
      "vote_average": 7.0,
      "popularity": 4.123533,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Gun Shy",
      "budget": 10000000,
      "revenue": 1631839,
      "vote_average": 5.4,
      "popularity": 3.988432,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Iceman",
      "budget": 20000000,
      "revenue": 1969193,
      "vote_average": 6.4,
      "popularity": 19.494703,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "Killer Joe",
      "budget": 10000000,
      "revenue": 3665069,
      "vote_average": 6.5,
      "popularity": 16.436178,
      "genre": "Crime",
      "year": 2011.0
    },
    {
      "title": "The Joneses",
      "budget": 10000000,
      "revenue": 7022728,
      "vote_average": 6.1,
      "popularity": 14.979375,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "My Blueberry Nights",
      "budget": 10000000,
      "revenue": 21786738,
      "vote_average": 6.0,
      "popularity": 10.733761,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Swept Away",
      "budget": 10000000,
      "revenue": 598645,
      "vote_average": 4.8,
      "popularity": 4.570043,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "War, Inc.",
      "budget": 5000000,
      "revenue": 1296184,
      "vote_average": 5.6,
      "popularity": 6.265659,
      "genre": "Action",
      "year": 2008.0
    },
    {
      "title": "Coriolanus",
      "budget": 7700000,
      "revenue": 1072602,
      "vote_average": 5.9,
      "popularity": 7.554799,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "World's Greatest Dad",
      "budget": 10000000,
      "revenue": 295750,
      "vote_average": 6.5,
      "popularity": 9.805551,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Adventureland",
      "budget": 9500000,
      "revenue": 17164377,
      "vote_average": 6.4,
      "popularity": 19.978021,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Lost City",
      "budget": 9600000,
      "revenue": 4386236,
      "vote_average": 6.0,
      "popularity": 3.588529,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Next Friday",
      "budget": 11000000,
      "revenue": 59827328,
      "vote_average": 6.4,
      "popularity": 9.337388,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "You Only Live Twice",
      "budget": 9500000,
      "revenue": 111584787,
      "vote_average": 6.5,
      "popularity": 28.675891,
      "genre": "Action",
      "year": 1967.0
    },
    {
      "title": "Amour",
      "budget": 8900000,
      "revenue": 19839492,
      "vote_average": 7.5,
      "popularity": 17.151293,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Poltergeist III",
      "budget": 10500000,
      "revenue": 14144000,
      "vote_average": 4.5,
      "popularity": 11.225044,
      "genre": "Horror",
      "year": 1988.0
    },
    {
      "title": "It's a Mad, Mad, Mad, Mad World",
      "budget": 9400000,
      "revenue": 60000000,
      "vote_average": 7.0,
      "popularity": 14.562991,
      "genre": "Action",
      "year": 1963.0
    },
    {
      "title": "Volver",
      "budget": 12899867,
      "revenue": 85582407,
      "vote_average": 7.3,
      "popularity": 19.747809,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Melancholia",
      "budget": 7400000,
      "revenue": 21817298,
      "vote_average": 7.0,
      "popularity": 36.173598,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Alien",
      "budget": 11000000,
      "revenue": 104931801,
      "vote_average": 7.9,
      "popularity": 94.184658,
      "genre": "Horror",
      "year": 1979.0
    },
    {
      "title": "The Runaways",
      "budget": 10000000,
      "revenue": 2995811,
      "vote_average": 6.3,
      "popularity": 17.611971,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Fiddler on the Roof",
      "budget": 9000000,
      "revenue": 83304330,
      "vote_average": 7.4,
      "popularity": 7.623979,
      "genre": "Drama",
      "year": 1971.0
    },
    {
      "title": "Thunderball",
      "budget": 5500000,
      "revenue": 141195658,
      "vote_average": 6.5,
      "popularity": 31.036,
      "genre": "Adventure",
      "year": 1965.0
    },
    {
      "title": "Loose Cannons",
      "budget": 7000000,
      "revenue": 8220215,
      "vote_average": 7.0,
      "popularity": 7.720692,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Set It Off",
      "budget": 9000000,
      "revenue": 41590886,
      "vote_average": 6.9,
      "popularity": 6.717994,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "The Best Man",
      "budget": 9000000,
      "revenue": 34573780,
      "vote_average": 6.8,
      "popularity": 3.951041,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Child's Play",
      "budget": 9000000,
      "revenue": 44196684,
      "vote_average": 6.3,
      "popularity": 27.600843,
      "genre": "Horror",
      "year": 1988.0
    },
    {
      "title": "Sicko",
      "budget": 9000000,
      "revenue": 24538513,
      "vote_average": 7.3,
      "popularity": 14.098952,
      "genre": "Documentary",
      "year": 2007.0
    },
    {
      "title": "The Purge: Anarchy",
      "budget": 9000000,
      "revenue": 108782847,
      "vote_average": 6.6,
      "popularity": 82.975841,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "Harold & Kumar Go to White Castle",
      "budget": 9000000,
      "revenue": 23936908,
      "vote_average": 6.6,
      "popularity": 18.514292,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Boiler Room",
      "budget": 26000000,
      "revenue": 28780255,
      "vote_average": 6.5,
      "popularity": 11.233081,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "Trading Places",
      "budget": 40600000,
      "revenue": 90400000,
      "vote_average": 7.1,
      "popularity": 34.022209,
      "genre": "Comedy",
      "year": 1983.0
    },
    {
      "title": "Black Christmas",
      "budget": 9000000,
      "revenue": 21510851,
      "vote_average": 4.8,
      "popularity": 4.134327,
      "genre": "Horror",
      "year": 2006.0
    },
    {
      "title": "The Way of the Gun",
      "budget": 8500000,
      "revenue": 19125401,
      "vote_average": 6.4,
      "popularity": 8.775844,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "Igby Goes Down",
      "budget": 9000000,
      "revenue": 4777465,
      "vote_average": 6.5,
      "popularity": 2.062087,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "PCU",
      "budget": 9000000,
      "revenue": 4350774,
      "vote_average": 6.0,
      "popularity": 8.738737,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "Gracie",
      "budget": 9000000,
      "revenue": 2955039,
      "vote_average": 6.0,
      "popularity": 2.365328,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Glee: The Concert Movie",
      "budget": 9000000,
      "revenue": 18663238,
      "vote_average": 6.8,
      "popularity": 9.933926,
      "genre": "Documentary",
      "year": 2011.0
    },
    {
      "title": "Barbecue",
      "budget": 6000000,
      "revenue": 14348529,
      "vote_average": 5.8,
      "popularity": 5.119593,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Princess Kaiulani",
      "budget": 9000000,
      "revenue": 771499,
      "vote_average": 4.8,
      "popularity": 0.717811,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Opal Dream",
      "budget": 5000000,
      "revenue": 140666,
      "vote_average": 6.1,
      "popularity": 1.458884,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Undiscovered",
      "budget": 9000000,
      "revenue": 1046166,
      "vote_average": 4.5,
      "popularity": 2.009597,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Crocodile Dundee",
      "budget": 5000000,
      "revenue": 328203506,
      "vote_average": 6.3,
      "popularity": 16.072466,
      "genre": "Adventure",
      "year": 1986.0
    },
    {
      "title": "Awake",
      "budget": 86000000,
      "revenue": 14373825,
      "vote_average": 6.3,
      "popularity": 18.172736,
      "genre": "Thriller",
      "year": 2007.0
    },
    {
      "title": "The Lost Boys",
      "budget": 8500000,
      "revenue": 32222567,
      "vote_average": 6.8,
      "popularity": 24.750909,
      "genre": "Horror",
      "year": 1987.0
    },
    {
      "title": "Crazy Heart",
      "budget": 7000000,
      "revenue": 39462438,
      "vote_average": 6.8,
      "popularity": 17.697042,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "The Rose",
      "budget": 9250000,
      "revenue": 29174648,
      "vote_average": 6.8,
      "popularity": 7.000949,
      "genre": "Drama",
      "year": 1979.0
    },
    {
      "title": "Baggage Claim",
      "budget": 8500000,
      "revenue": 22456509,
      "vote_average": 5.6,
      "popularity": 11.436405,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Barbarella",
      "budget": 9000000,
      "revenue": 2500000,
      "vote_average": 5.7,
      "popularity": 14.171759,
      "genre": "Science Fiction",
      "year": 1968.0
    },
    {
      "title": "The Namesake",
      "budget": 12000000,
      "revenue": 20138836,
      "vote_average": 6.8,
      "popularity": 3.604863,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "The DUFF",
      "budget": 8500000,
      "revenue": 43528634,
      "vote_average": 6.8,
      "popularity": 40.28709,
      "genre": "Romance",
      "year": 2015.0
    },
    {
      "title": "Glitter",
      "budget": 22000000,
      "revenue": 5271666,
      "vote_average": 3.4,
      "popularity": 3.809131,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Bright Star",
      "budget": 8500000,
      "revenue": 4440055,
      "vote_average": 6.8,
      "popularity": 9.230073,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "My Name Is Khan",
      "budget": 12000000,
      "revenue": 42345360,
      "vote_average": 7.7,
      "popularity": 14.719886,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "All Is Lost",
      "budget": 9000000,
      "revenue": 6108720,
      "vote_average": 6.6,
      "popularity": 28.540614,
      "genre": "Action",
      "year": 2013.0
    },
    {
      "title": "Limbo",
      "budget": 8000000,
      "revenue": 1997807,
      "vote_average": 7.0,
      "popularity": 0.034259,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "The Wind That Shakes the Barley",
      "budget": 6500000,
      "revenue": 22889018,
      "vote_average": 7.1,
      "popularity": 6.787967,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Yeh Jawaani Hai Deewani",
      "budget": 7700000,
      "revenue": 46000000,
      "vote_average": 7.2,
      "popularity": 3.353176,
      "genre": "Romance",
      "year": 2013.0
    },
    {
      "title": "Quo Vadis",
      "budget": 8250000,
      "revenue": 30000000,
      "vote_average": 7.0,
      "popularity": 7.973109,
      "genre": "Drama",
      "year": 1951.0
    },
    {
      "title": "Pulp Fiction",
      "budget": 8000000,
      "revenue": 213928762,
      "vote_average": 8.3,
      "popularity": 121.463076,
      "genre": "Thriller",
      "year": 1994.0
    },
    {
      "title": "Nightcrawler",
      "budget": 8500000,
      "revenue": 38697217,
      "vote_average": 7.6,
      "popularity": 89.095538,
      "genre": "Crime",
      "year": 2014.0
    },
    {
      "title": "Club Dread",
      "budget": 8500000,
      "revenue": 5001655,
      "vote_average": 5.1,
      "popularity": 2.62082,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "The Sound of Music",
      "budget": 8200000,
      "revenue": 286214286,
      "vote_average": 7.4,
      "popularity": 37.960289,
      "genre": "Drama",
      "year": 1965.0
    },
    {
      "title": "Splash",
      "budget": 8000000,
      "revenue": 69821334,
      "vote_average": 6.1,
      "popularity": 21.735068,
      "genre": "Comedy",
      "year": 1984.0
    },
    {
      "title": "Little Miss Sunshine",
      "budget": 8000000,
      "revenue": 100523181,
      "vote_average": 7.5,
      "popularity": 14.793177,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Stand by Me",
      "budget": 8000000,
      "revenue": 52287414,
      "vote_average": 7.8,
      "popularity": 51.109279,
      "genre": "Crime",
      "year": 1986.0
    },
    {
      "title": "28 Days Later",
      "budget": 5000000,
      "revenue": 82719885,
      "vote_average": 7.1,
      "popularity": 45.490374,
      "genre": "Horror",
      "year": 2002.0
    },
    {
      "title": "Escape from Alcatraz",
      "budget": 8000000,
      "revenue": 43000000,
      "vote_average": 7.2,
      "popularity": 26.356697,
      "genre": "Crime",
      "year": 1979.0
    },
    {
      "title": "Brown Sugar",
      "budget": 8000000,
      "revenue": 27362712,
      "vote_average": 7.0,
      "popularity": 3.501158,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "50\/50",
      "budget": 8000000,
      "revenue": 39187783,
      "vote_average": 7.0,
      "popularity": 33.372828,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "That Awkward Moment",
      "budget": 8000000,
      "revenue": 26049082,
      "vote_average": 6.1,
      "popularity": 37.821106,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "On Her Majesty's Secret Service",
      "budget": 6500000,
      "revenue": 81974493,
      "vote_average": 6.5,
      "popularity": 25.289665,
      "genre": "Adventure",
      "year": 1969.0
    },
    {
      "title": "New Nightmare",
      "budget": 14000000,
      "revenue": 18090181,
      "vote_average": 6.4,
      "popularity": 14.730796,
      "genre": "Horror",
      "year": 1994.0
    },
    {
      "title": "Drive Me Crazy",
      "budget": 8000000,
      "revenue": 22593409,
      "vote_average": 5.8,
      "popularity": 4.482714,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Akeelah and the Bee",
      "budget": 8000000,
      "revenue": 18948425,
      "vote_average": 6.7,
      "popularity": 4.932893,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Half Baked",
      "budget": 8000000,
      "revenue": 17460020,
      "vote_average": 6.4,
      "popularity": 7.894489,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "New in Town",
      "budget": 8000000,
      "revenue": 29010817,
      "vote_average": 5.2,
      "popularity": 13.987772,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "American Psycho",
      "budget": 7000000,
      "revenue": 34266564,
      "vote_average": 7.3,
      "popularity": 45.310443,
      "genre": "Thriller",
      "year": 2000.0
    },
    {
      "title": "The Good Girl",
      "budget": 8000000,
      "revenue": 16856124,
      "vote_average": 6.1,
      "popularity": 9.799177,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Bon Cop Bad Cop",
      "budget": 8000000,
      "revenue": 12671300,
      "vote_average": 6.5,
      "popularity": 5.069095,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "The Boondock Saints II: All Saints Day",
      "budget": 8000000,
      "revenue": 10629321,
      "vote_average": 5.9,
      "popularity": 13.517017,
      "genre": "Action",
      "year": 2009.0
    },
    {
      "title": "Easy A",
      "budget": 8000000,
      "revenue": 74952305,
      "vote_average": 6.7,
      "popularity": 45.395839,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Shadow of the Vampire",
      "budget": 8000000,
      "revenue": 8279017,
      "vote_average": 6.6,
      "popularity": 5.93923,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Prom",
      "budget": 8000000,
      "revenue": 10130000,
      "vote_average": 5.7,
      "popularity": 11.837067,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Anomalisa",
      "budget": 8000000,
      "revenue": 5659286,
      "vote_average": 7.0,
      "popularity": 21.024346,
      "genre": "Animation",
      "year": 2015.0
    },
    {
      "title": "Another Year",
      "budget": 8000000,
      "revenue": 18124262,
      "vote_average": 7.0,
      "popularity": 7.235794,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Showdown in Little Tokyo",
      "budget": 8000000,
      "revenue": 2275557,
      "vote_average": 5.7,
      "popularity": 8.403859,
      "genre": "Action",
      "year": 1991.0
    },
    {
      "title": "It's Kind of a Funny Story",
      "budget": 8000000,
      "revenue": 6491240,
      "vote_average": 6.9,
      "popularity": 13.143045,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Prefontaine",
      "budget": 8000000,
      "revenue": 589304,
      "vote_average": 6.7,
      "popularity": 8.717235,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Begin Again",
      "budget": 8000000,
      "revenue": 63464861,
      "vote_average": 7.3,
      "popularity": 35.735689,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Down in the Valley",
      "budget": 8000000,
      "revenue": 852872,
      "vote_average": 5.9,
      "popularity": 7.433574,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Brooklyn Rules",
      "budget": 8000000,
      "revenue": 458232,
      "vote_average": 5.8,
      "popularity": 4.090382,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Fido",
      "budget": 8000000,
      "revenue": 426224,
      "vote_average": 6.6,
      "popularity": 5.244518,
      "genre": "Romance",
      "year": 2006.0
    },
    {
      "title": "Wild Target",
      "budget": 8000000,
      "revenue": 3453043,
      "vote_average": 6.4,
      "popularity": 10.791954,
      "genre": "Action",
      "year": 2010.0
    },
    {
      "title": "10th & Wolf",
      "budget": 8000000,
      "revenue": 143451,
      "vote_average": 6.3,
      "popularity": 3.942464,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "Akira",
      "budget": 8000000,
      "revenue": 553171,
      "vote_average": 7.8,
      "popularity": 39.338097,
      "genre": "Science Fiction",
      "year": 1988.0
    },
    {
      "title": "The Death and Life of Bobby Z",
      "budget": 22000000,
      "revenue": 413454,
      "vote_average": 5.8,
      "popularity": 12.893219,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "The Rocket: The Legend of Rocket Richard",
      "budget": 8000000,
      "revenue": 2019009,
      "vote_average": 6.1,
      "popularity": 0.983484,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Swimming Pool",
      "budget": 7800000,
      "revenue": 22441323,
      "vote_average": 6.4,
      "popularity": 11.000654,
      "genre": "Thriller",
      "year": 2003.0
    },
    {
      "title": "Driving Miss Daisy",
      "budget": 7500000,
      "revenue": 145793296,
      "vote_average": 7.0,
      "popularity": 19.585801,
      "genre": "Comedy",
      "year": 1989.0
    },
    {
      "title": "Rumble in the Bronx",
      "budget": 7500000,
      "revenue": 32392047,
      "vote_average": 6.5,
      "popularity": 17.318839,
      "genre": "Crime",
      "year": 1995.0
    },
    {
      "title": "Thank You for Smoking",
      "budget": 6500000,
      "revenue": 24793509,
      "vote_average": 7.1,
      "popularity": 29.01153,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Hostel: Part II",
      "budget": 10200000,
      "revenue": 35619521,
      "vote_average": 5.6,
      "popularity": 20.745052,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "An Education",
      "budget": 7500000,
      "revenue": 26096852,
      "vote_average": 6.8,
      "popularity": 16.990308,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Shopgirl",
      "budget": 10284523,
      "revenue": 11588205,
      "vote_average": 5.7,
      "popularity": 4.820166,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Narc",
      "budget": 6500000,
      "revenue": 12633747,
      "vote_average": 6.8,
      "popularity": 8.526635,
      "genre": "Action",
      "year": 2002.0
    },
    {
      "title": "Men with Brooms",
      "budget": 7500000,
      "revenue": 4245870,
      "vote_average": 4.5,
      "popularity": 1.369528,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "The Work and the Glory",
      "budget": 7500000,
      "revenue": 3347647,
      "vote_average": 6.1,
      "popularity": 0.571663,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Extract",
      "budget": 8000000,
      "revenue": 10848783,
      "vote_average": 5.7,
      "popularity": 14.652342,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Albert Nobbs",
      "budget": 8000000,
      "revenue": 5634828,
      "vote_average": 6.2,
      "popularity": 7.802245,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Wave",
      "budget": 7500000,
      "revenue": 19000000,
      "vote_average": 7.5,
      "popularity": 25.281197,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Neon Demon",
      "budget": 7000000,
      "revenue": 1333124,
      "vote_average": 6.4,
      "popularity": 38.150787,
      "genre": "Thriller",
      "year": 2016.0
    },
    {
      "title": "Harry Brown",
      "budget": 7300000,
      "revenue": 10329747,
      "vote_average": 6.7,
      "popularity": 16.829837,
      "genre": "Thriller",
      "year": 2009.0
    },
    {
      "title": "Juno",
      "budget": 7500000,
      "revenue": 231411584,
      "vote_average": 7.0,
      "popularity": 19.782725,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Diamonds Are Forever",
      "budget": 7200000,
      "revenue": 116019547,
      "vote_average": 6.3,
      "popularity": 34.634181,
      "genre": "Adventure",
      "year": 1971.0
    },
    {
      "title": "The Godfather",
      "budget": 6000000,
      "revenue": 245066411,
      "vote_average": 8.4,
      "popularity": 143.659698,
      "genre": "Drama",
      "year": 1972.0
    },
    {
      "title": "Flashdance",
      "budget": 4000000,
      "revenue": 92921203,
      "vote_average": 6.1,
      "popularity": 18.422323,
      "genre": "Drama",
      "year": 1983.0
    },
    {
      "title": "(500) Days of Summer",
      "budget": 7500000,
      "revenue": 60722734,
      "vote_average": 7.2,
      "popularity": 45.610993,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "The Piano",
      "budget": 7000000,
      "revenue": 116700000,
      "vote_average": 7.1,
      "popularity": 17.681707,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "Magic Mike",
      "budget": 7000000,
      "revenue": 167221571,
      "vote_average": 6.1,
      "popularity": 35.897151,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Live and Let Die",
      "budget": 7000000,
      "revenue": 161777836,
      "vote_average": 6.4,
      "popularity": 30.465138,
      "genre": "Adventure",
      "year": 1973.0
    },
    {
      "title": "Jumping the Broom",
      "budget": 6600000,
      "revenue": 37710610,
      "vote_average": 6.0,
      "popularity": 4.492455,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Good Night, and Good Luck.",
      "budget": 7000000,
      "revenue": 54600000,
      "vote_average": 6.8,
      "popularity": 17.717681,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Capote",
      "budget": 7000000,
      "revenue": 49084830,
      "vote_average": 6.8,
      "popularity": 17.434862,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Desperado",
      "budget": 7000000,
      "revenue": 25405445,
      "vote_average": 6.8,
      "popularity": 25.511217,
      "genre": "Thriller",
      "year": 1995.0
    },
    {
      "title": "Logan's Run",
      "budget": 9000000,
      "revenue": 25000000,
      "vote_average": 6.6,
      "popularity": 12.268143,
      "genre": "Adventure",
      "year": 1976.0
    },
    {
      "title": "The Man with the Golden Gun",
      "budget": 7000000,
      "revenue": 97572000,
      "vote_average": 6.3,
      "popularity": 30.214716,
      "genre": "Adventure",
      "year": 1974.0
    },
    {
      "title": "Action Jackson",
      "budget": 7000000,
      "revenue": 20256975,
      "vote_average": 4.9,
      "popularity": 6.872784,
      "genre": "Action",
      "year": 1988.0
    },
    {
      "title": "Devil's Due",
      "budget": 7000000,
      "revenue": 36433975,
      "vote_average": 4.4,
      "popularity": 14.741589,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "Flirting with Disaster",
      "budget": 7000000,
      "revenue": 14702438,
      "vote_average": 6.3,
      "popularity": 5.500324,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Dope",
      "budget": 700000,
      "revenue": 17986781,
      "vote_average": 7.2,
      "popularity": 29.761163,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "In Too Deep",
      "budget": 7000000,
      "revenue": 14011454,
      "vote_average": 6.2,
      "popularity": 2.772178,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "House of 1000 Corpses",
      "budget": 7000000,
      "revenue": 16829545,
      "vote_average": 6.0,
      "popularity": 19.301432,
      "genre": "Horror",
      "year": 2003.0
    },
    {
      "title": "A Serious Man",
      "budget": 7000000,
      "revenue": 31430334,
      "vote_average": 6.6,
      "popularity": 23.612409,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Beyond the Lights",
      "budget": 7000000,
      "revenue": 14618727,
      "vote_average": 7.0,
      "popularity": 8.079046,
      "genre": "Romance",
      "year": 2014.0
    },
    {
      "title": "The Last Temptation of Christ",
      "budget": 7000000,
      "revenue": 8373585,
      "vote_average": 7.0,
      "popularity": 14.672151,
      "genre": "Drama",
      "year": 1988.0
    },
    {
      "title": "Outside Providence",
      "budget": 7000000,
      "revenue": 7292175,
      "vote_average": 5.6,
      "popularity": 2.627232,
      "genre": "Romance",
      "year": 1999.0
    },
    {
      "title": "The Other Side of Heaven",
      "budget": 7000000,
      "revenue": 4720371,
      "vote_average": 6.7,
      "popularity": 2.206097,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Veer-Zaara",
      "budget": 7000000,
      "revenue": 29385320,
      "vote_average": 7.4,
      "popularity": 3.721858,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Auto Focus",
      "budget": 7000000,
      "revenue": 2062066,
      "vote_average": 6.1,
      "popularity": 7.051521,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "We Need to Talk About Kevin",
      "budget": 7000000,
      "revenue": 6038942,
      "vote_average": 7.4,
      "popularity": 21.276864,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Losin' It",
      "budget": 7000000,
      "revenue": 1246141,
      "vote_average": 4.5,
      "popularity": 2.550045,
      "genre": "Comedy",
      "year": 1983.0
    },
    {
      "title": "I Hope They Serve Beer in Hell",
      "budget": 7000000,
      "revenue": 1429299,
      "vote_average": 5.7,
      "popularity": 7.155519,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Hesher",
      "budget": 7000000,
      "revenue": 382946,
      "vote_average": 6.7,
      "popularity": 13.635828,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Freeheld",
      "budget": 7000000,
      "revenue": 573335,
      "vote_average": 7.1,
      "popularity": 8.184588,
      "genre": "Romance",
      "year": 2015.0
    },
    {
      "title": "The Extra Man",
      "budget": 7000000,
      "revenue": 453079,
      "vote_average": 5.9,
      "popularity": 2.26778,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Hard to Be a God",
      "budget": 7000000,
      "revenue": 1310673,
      "vote_average": 6.7,
      "popularity": 3.120016,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Snow Queen",
      "budget": 7000000,
      "revenue": 12400000,
      "vote_average": 5.1,
      "popularity": 5.33861,
      "genre": "Animation",
      "year": 2012.0
    },
    {
      "title": "Stargate: The Ark of Truth",
      "budget": 7000000,
      "revenue": 8900000,
      "vote_average": 6.9,
      "popularity": 8.591387,
      "genre": "Adventure",
      "year": 2008.0
    },
    {
      "title": "Dazed and Confused",
      "budget": 6900000,
      "revenue": 7993039,
      "vote_average": 7.4,
      "popularity": 26.181753,
      "genre": "Comedy",
      "year": 1993.0
    },
    {
      "title": "House at the End of the Street",
      "budget": 6900000,
      "revenue": 44287131,
      "vote_average": 5.6,
      "popularity": 25.613197,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "Incendies",
      "budget": 6800000,
      "revenue": 7103838,
      "vote_average": 7.9,
      "popularity": 21.285206,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Annabelle",
      "budget": 6500000,
      "revenue": 255273813,
      "vote_average": 5.6,
      "popularity": 60.225219,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "Boyz n the Hood",
      "budget": 6500000,
      "revenue": 57504069,
      "vote_average": 7.4,
      "popularity": 17.705671,
      "genre": "Crime",
      "year": 1991.0
    },
    {
      "title": "La Bamba",
      "budget": 6500000,
      "revenue": 54215416,
      "vote_average": 6.8,
      "popularity": 6.847099,
      "genre": "Drama",
      "year": 1987.0
    },
    {
      "title": "Dressed to Kill",
      "budget": 6500000,
      "revenue": 31899000,
      "vote_average": 6.8,
      "popularity": 11.208769,
      "genre": "Horror",
      "year": 1980.0
    },
    {
      "title": "Go",
      "budget": 6500000,
      "revenue": 28451622,
      "vote_average": 7.0,
      "popularity": 11.142389,
      "genre": "Crime",
      "year": 1999.0
    },
    {
      "title": "Friends with Money",
      "budget": 6500000,
      "revenue": 13368437,
      "vote_average": 5.1,
      "popularity": 11.885221,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "The Andromeda Strain",
      "budget": 6500000,
      "revenue": 12376563,
      "vote_average": 7.0,
      "popularity": 12.524953,
      "genre": "Science Fiction",
      "year": 1971.0
    },
    {
      "title": "Shame",
      "budget": 6500000,
      "revenue": 17693675,
      "vote_average": 7.0,
      "popularity": 40.688426,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Layer Cake",
      "budget": 6500000,
      "revenue": 11850214,
      "vote_average": 7.0,
      "popularity": 24.0034,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "The Work and the Glory II: American Zion",
      "budget": 6500000,
      "revenue": 2025032,
      "vote_average": 8.0,
      "popularity": 2.639106,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The East",
      "budget": 6500000,
      "revenue": 2401510,
      "vote_average": 6.5,
      "popularity": 16.574756,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "A Home at the End of the World",
      "budget": 6500000,
      "revenue": 1548955,
      "vote_average": 6.8,
      "popularity": 5.483531,
      "genre": "Romance",
      "year": 2004.0
    },
    {
      "title": "The Messenger",
      "budget": 6500000,
      "revenue": 1521261,
      "vote_average": 7.1,
      "popularity": 8.432401,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "The Terminator",
      "budget": 6400000,
      "revenue": 78371200,
      "vote_average": 7.3,
      "popularity": 74.234793,
      "genre": "Action",
      "year": 1984.0
    },
    {
      "title": "Good bye, Lenin!",
      "budget": 4800000,
      "revenue": 79384880,
      "vote_average": 7.4,
      "popularity": 11.086001,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "The Return of the Living Dead",
      "budget": 4000000,
      "revenue": 14237000,
      "vote_average": 7.3,
      "popularity": 14.961629,
      "genre": "Comedy",
      "year": 1985.0
    },
    {
      "title": "Mallrats",
      "budget": 6000000,
      "revenue": 2122561,
      "vote_average": 6.8,
      "popularity": 16.139771,
      "genre": "Romance",
      "year": 1995.0
    },
    {
      "title": "Grease",
      "budget": 6000000,
      "revenue": 181813770,
      "vote_average": 7.2,
      "popularity": 67.608041,
      "genre": "Romance",
      "year": 1978.0
    },
    {
      "title": "Platoon",
      "budget": 6000000,
      "revenue": 138530565,
      "vote_average": 7.5,
      "popularity": 49.802914,
      "genre": "Drama",
      "year": 1986.0
    },
    {
      "title": "Fahrenheit 9\/11",
      "budget": 6000000,
      "revenue": 119114517,
      "vote_average": 6.8,
      "popularity": 16.20985,
      "genre": "Documentary",
      "year": 2004.0
    },
    {
      "title": "Butch Cassidy and the Sundance Kid",
      "budget": 6000000,
      "revenue": 102308889,
      "vote_average": 7.4,
      "popularity": 24.499996,
      "genre": "History",
      "year": 1969.0
    },
    {
      "title": "Mary Poppins",
      "budget": 6000000,
      "revenue": 102272727,
      "vote_average": 7.4,
      "popularity": 59.961523,
      "genre": "Comedy",
      "year": 1964.0
    },
    {
      "title": "West Side Story",
      "budget": 6000000,
      "revenue": 43656822,
      "vote_average": 7.0,
      "popularity": 23.431117,
      "genre": "Crime",
      "year": 1961.0
    },
    {
      "title": "Caddyshack",
      "budget": 6000000,
      "revenue": 39846344,
      "vote_average": 6.6,
      "popularity": 15.929648,
      "genre": "Comedy",
      "year": 1980.0
    },
    {
      "title": "The Wood",
      "budget": 6000000,
      "revenue": 25059640,
      "vote_average": 7.1,
      "popularity": 5.537646,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Usual Suspects",
      "budget": 6000000,
      "revenue": 23341568,
      "vote_average": 8.1,
      "popularity": 64.025031,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "A Nightmare on Elm Street 5: The Dream Child",
      "budget": 8000000,
      "revenue": 22168359,
      "vote_average": 5.5,
      "popularity": 12.654051,
      "genre": "Horror",
      "year": 1989.0
    },
    {
      "title": "National Lampoon\u2019s Van Wilder",
      "budget": 5000000,
      "revenue": 38275483,
      "vote_average": 5.9,
      "popularity": 35.108498,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "The Wrestler",
      "budget": 6000000,
      "revenue": 44703995,
      "vote_average": 7.3,
      "popularity": 40.196514,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Duel in the Sun",
      "budget": 6000000,
      "revenue": 20400000,
      "vote_average": 6.2,
      "popularity": 7.60445,
      "genre": "Western",
      "year": 1946.0
    },
    {
      "title": "Escape from New York",
      "budget": 6000000,
      "revenue": 50244700,
      "vote_average": 6.9,
      "popularity": 24.351305,
      "genre": "Science Fiction",
      "year": 1981.0
    },
    {
      "title": "Daddy Day Camp",
      "budget": 6000000,
      "revenue": 18197398,
      "vote_average": 4.4,
      "popularity": 12.601677,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Mr. Nice Guy",
      "budget": 12716953,
      "revenue": 18814720,
      "vote_average": 6.3,
      "popularity": 7.077505,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "A Mighty Wind",
      "budget": 6000000,
      "revenue": 18750246,
      "vote_average": 6.6,
      "popularity": 4.053017,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Sliding Doors",
      "budget": 6000000,
      "revenue": 58000000,
      "vote_average": 6.5,
      "popularity": 15.639016,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Tales from the Hood",
      "budget": 6000000,
      "revenue": 12000000,
      "vote_average": 5.4,
      "popularity": 3.89204,
      "genre": "Crime",
      "year": 1995.0
    },
    {
      "title": "The Last King of Scotland",
      "budget": 6000000,
      "revenue": 48027970,
      "vote_average": 7.4,
      "popularity": 26.286954,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Halloween 5: The Revenge of Michael Myers",
      "budget": 5000000,
      "revenue": 11642254,
      "vote_average": 5.2,
      "popularity": 8.008844,
      "genre": "Horror",
      "year": 1989.0
    },
    {
      "title": "Bernie",
      "budget": 5000000,
      "revenue": 9206470,
      "vote_average": 6.5,
      "popularity": 12.68514,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Dolphins and Whales: Tribes of the Ocean",
      "budget": 6000000,
      "revenue": 7518876,
      "vote_average": 8.0,
      "popularity": 0.041651,
      "genre": "Documentary",
      "year": 2008.0
    },
    {
      "title": "200 Cigarettes",
      "budget": 6000000,
      "revenue": 6852450,
      "vote_average": 6.1,
      "popularity": 3.561198,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Words",
      "budget": 6000000,
      "revenue": 13231461,
      "vote_average": 6.4,
      "popularity": 14.988746,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "City Island",
      "budget": 6000000,
      "revenue": 6670712,
      "vote_average": 6.9,
      "popularity": 6.497285,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "The Guard",
      "budget": 6000000,
      "revenue": 19560274,
      "vote_average": 6.8,
      "popularity": 19.411141,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "College",
      "budget": 7000000,
      "revenue": 6230276,
      "vote_average": 4.8,
      "popularity": 7.034618,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "The Virgin Suicides",
      "budget": 6000000,
      "revenue": 10409377,
      "vote_average": 7.1,
      "popularity": 26.218912,
      "genre": "Drama",
      "year": 1999.0
    },
    {
      "title": "Wish I Was Here",
      "budget": 5500000,
      "revenue": 5483299,
      "vote_average": 6.4,
      "popularity": 15.015271,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Simply Irresistible",
      "budget": 6000000,
      "revenue": 4398989,
      "vote_average": 5.5,
      "popularity": 5.696491,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Only the Strong",
      "budget": 6000000,
      "revenue": 3283371,
      "vote_average": 6.9,
      "popularity": 5.411243,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Shattered Glass",
      "budget": 6000000,
      "revenue": 2944752,
      "vote_average": 6.6,
      "popularity": 6.27257,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Novocaine",
      "budget": 6000000,
      "revenue": 2025238,
      "vote_average": 6.0,
      "popularity": 4.148253,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The Wild Bunch",
      "budget": 6244087,
      "revenue": 638641,
      "vote_average": 7.6,
      "popularity": 14.970654,
      "genre": "Adventure",
      "year": 1969.0
    },
    {
      "title": "The Wackness",
      "budget": 6000000,
      "revenue": 2899975,
      "vote_average": 6.2,
      "popularity": 7.161051,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Beastmaster 2: Through the Portal of Time",
      "budget": 6000000,
      "revenue": 869325,
      "vote_average": 4.6,
      "popularity": 1.478505,
      "genre": "Action",
      "year": 1991.0
    },
    {
      "title": "The 5th Quarter",
      "budget": 6000000,
      "revenue": 399611,
      "vote_average": 4.7,
      "popularity": 0.215464,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Snow Flower and the Secret Fan",
      "budget": 134005,
      "revenue": 1332231,
      "vote_average": 5.3,
      "popularity": 2.260315,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Videodrome",
      "budget": 5952000,
      "revenue": 2120439,
      "vote_average": 7.1,
      "popularity": 18.119265,
      "genre": "Horror",
      "year": 1983.0
    },
    {
      "title": "The Spanish Apartment",
      "budget": 5300000,
      "revenue": 3897799,
      "vote_average": 7.0,
      "popularity": 13.034602,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Winter in Wartime",
      "budget": 4000000,
      "revenue": 530048,
      "vote_average": 6.8,
      "popularity": 5.013575,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Train",
      "budget": 5800000,
      "revenue": 6800000,
      "vote_average": 7.2,
      "popularity": 4.49029,
      "genre": "Action",
      "year": 1964.0
    },
    {
      "title": "The Protector",
      "budget": 6000000,
      "revenue": 27165581,
      "vote_average": 6.8,
      "popularity": 11.81832,
      "genre": "Action",
      "year": 2005.0
    },
    {
      "title": "Bend It Like Beckham",
      "budget": 3500159,
      "revenue": 76578641,
      "vote_average": 6.2,
      "popularity": 22.054546,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Crossover",
      "budget": 5800000,
      "revenue": 7000000,
      "vote_average": 4.2,
      "popularity": 3.201886,
      "genre": "Action",
      "year": 2006.0
    },
    {
      "title": "[REC]\u00b2",
      "budget": 5600000,
      "revenue": 18469680,
      "vote_average": 6.4,
      "popularity": 22.341462,
      "genre": "Thriller",
      "year": 2009.0
    },
    {
      "title": "The Sting",
      "budget": 5500000,
      "revenue": 159616327,
      "vote_average": 7.9,
      "popularity": 28.500913,
      "genre": "Comedy",
      "year": 1973.0
    },
    {
      "title": "Chariots of Fire",
      "budget": 5500000,
      "revenue": 58972904,
      "vote_average": 6.8,
      "popularity": 10.439971,
      "genre": "Drama",
      "year": 1981.0
    },
    {
      "title": "High Plains Drifter",
      "budget": 5500000,
      "revenue": 15700000,
      "vote_average": 7.4,
      "popularity": 19.127239,
      "genre": "Western",
      "year": 1973.0
    },
    {
      "title": "Galaxina",
      "budget": 5500000,
      "revenue": 4865000,
      "vote_average": 3.3,
      "popularity": 2.141143,
      "genre": "Comedy",
      "year": 1980.0
    },
    {
      "title": "Mambo Italiano",
      "budget": 4361898,
      "revenue": 3031801,
      "vote_average": 5.6,
      "popularity": 2.080741,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Wonderland",
      "budget": 5000000,
      "revenue": 2466444,
      "vote_average": 6.2,
      "popularity": 7.79068,
      "genre": "Crime",
      "year": 2003.0
    },
    {
      "title": "Do the Right Thing",
      "budget": 6500000,
      "revenue": 37295445,
      "vote_average": 7.6,
      "popularity": 15.580335,
      "genre": "Drama",
      "year": 1989.0
    },
    {
      "title": "Rang De Basanti",
      "budget": 2200000,
      "revenue": 11502151,
      "vote_average": 7.2,
      "popularity": 5.206967,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Miss Julie",
      "budget": 5500000,
      "revenue": 5000000,
      "vote_average": 5.9,
      "popularity": 5.033065,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Saw II",
      "budget": 4000000,
      "revenue": 152925093,
      "vote_average": 6.3,
      "popularity": 42.187986,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "10 Cloverfield Lane",
      "budget": 15000000,
      "revenue": 108286421,
      "vote_average": 6.8,
      "popularity": 53.698683,
      "genre": "Thriller",
      "year": 2016.0
    },
    {
      "title": "Jackass: The Movie",
      "budget": 5000000,
      "revenue": 64282312,
      "vote_average": 6.1,
      "popularity": 14.752587,
      "genre": "Documentary",
      "year": 2002.0
    },
    {
      "title": "Lights Out",
      "budget": 4900000,
      "revenue": 44107032,
      "vote_average": 6.3,
      "popularity": 48.170508,
      "genre": "Horror",
      "year": 2016.0
    },
    {
      "title": "Paranormal Activity 3",
      "budget": 5000000,
      "revenue": 205703818,
      "vote_average": 5.9,
      "popularity": 29.15813,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Ouija",
      "budget": 5000000,
      "revenue": 103590271,
      "vote_average": 4.9,
      "popularity": 56.30466,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "A Nightmare on Elm Street 3: Dream Warriors",
      "budget": 5000000,
      "revenue": 44793222,
      "vote_average": 6.5,
      "popularity": 17.304055,
      "genre": "Horror",
      "year": 1987.0
    },
    {
      "title": "Instructions Not Included",
      "budget": 5500000,
      "revenue": 99067206,
      "vote_average": 7.5,
      "popularity": 9.59729,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Paranormal Activity 4",
      "budget": 5000000,
      "revenue": 142817992,
      "vote_average": 5.2,
      "popularity": 20.326337,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "The Robe",
      "budget": 4100000,
      "revenue": 36000000,
      "vote_average": 6.4,
      "popularity": 4.028875,
      "genre": "Drama",
      "year": 1953.0
    },
    {
      "title": "The Return of the Pink Panther",
      "budget": 5000000,
      "revenue": 41833347,
      "vote_average": 6.7,
      "popularity": 6.470766,
      "genre": "Comedy",
      "year": 1975.0
    },
    {
      "title": "Freddy's Dead: The Final Nightmare",
      "budget": 11000000,
      "revenue": 34872033,
      "vote_average": 5.1,
      "popularity": 16.856231,
      "genre": "Horror",
      "year": 1991.0
    },
    {
      "title": "Monster",
      "budget": 8000000,
      "revenue": 60378584,
      "vote_average": 7.0,
      "popularity": 19.683187,
      "genre": "Crime",
      "year": 2003.0
    },
    {
      "title": "20,000 Leagues Under the Sea",
      "budget": 5000000,
      "revenue": 28200000,
      "vote_average": 6.8,
      "popularity": 9.358197,
      "genre": "Adventure",
      "year": 1954.0
    },
    {
      "title": "Paranormal Activity: The Marked Ones",
      "budget": 5000000,
      "revenue": 86362372,
      "vote_average": 5.2,
      "popularity": 19.984477,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "The Elephant Man",
      "budget": 5000000,
      "revenue": 26010864,
      "vote_average": 7.9,
      "popularity": 30.271066,
      "genre": "Drama",
      "year": 1980.0
    },
    {
      "title": "Dallas Buyers Club",
      "budget": 5000000,
      "revenue": 55198285,
      "vote_average": 7.9,
      "popularity": 59.454473,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "The Lazarus Effect",
      "budget": 3300000,
      "revenue": 64110728,
      "vote_average": 5.1,
      "popularity": 20.304235,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Memento",
      "budget": 9000000,
      "revenue": 39723096,
      "vote_average": 8.1,
      "popularity": 60.715151,
      "genre": "Mystery",
      "year": 2000.0
    },
    {
      "title": "Oculus",
      "budget": 5000000,
      "revenue": 44030246,
      "vote_average": 6.3,
      "popularity": 35.871248,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "Clerks II",
      "budget": 5000000,
      "revenue": 26888376,
      "vote_average": 6.9,
      "popularity": 18.077963,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Billy Elliot",
      "budget": 5000000,
      "revenue": 110000000,
      "vote_average": 7.4,
      "popularity": 20.428237,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "The Way Way Back",
      "budget": 4600000,
      "revenue": 23198652,
      "vote_average": 7.1,
      "popularity": 32.14444,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "The Man from Snowy River",
      "budget": 3500000,
      "revenue": 20659423,
      "vote_average": 6.8,
      "popularity": 3.656491,
      "genre": "Family",
      "year": 1982.0
    },
    {
      "title": "Our Idiot Brother",
      "budget": 10000000,
      "revenue": 17273593,
      "vote_average": 5.9,
      "popularity": 15.688439,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "Race",
      "budget": 5000000,
      "revenue": 24804129,
      "vote_average": 7.1,
      "popularity": 22.9951,
      "genre": "Action",
      "year": 2016.0
    },
    {
      "title": "As Above, So Below",
      "budget": 5000000,
      "revenue": 40100000,
      "vote_average": 6.1,
      "popularity": 26.510558,
      "genre": "Horror",
      "year": 2014.0
    },
    {
      "title": "Still Alice",
      "budget": 5000000,
      "revenue": 43884652,
      "vote_average": 7.5,
      "popularity": 35.307577,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "The Egyptian",
      "budget": 5000000,
      "revenue": 15000000,
      "vote_average": 6.0,
      "popularity": 4.079111,
      "genre": "History",
      "year": 1954.0
    },
    {
      "title": "Nighthawks",
      "budget": 5000000,
      "revenue": 19905359,
      "vote_average": 6.4,
      "popularity": 7.058868,
      "genre": "Action",
      "year": 1981.0
    },
    {
      "title": "Friday the 13th Part VIII: Jason Takes Manhattan",
      "budget": 5000000,
      "revenue": 14000000,
      "vote_average": 4.8,
      "popularity": 12.904615,
      "genre": "Horror",
      "year": 1989.0
    },
    {
      "title": "My Big Fat Greek Wedding",
      "budget": 5000000,
      "revenue": 368744044,
      "vote_average": 6.2,
      "popularity": 18.115566,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Spring Breakers",
      "budget": 5000000,
      "revenue": 31724284,
      "vote_average": 5.0,
      "popularity": 62.554173,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Halloween: The Curse of Michael Myers",
      "budget": 5000000,
      "revenue": 15116634,
      "vote_average": 5.0,
      "popularity": 9.483717,
      "genre": "Horror",
      "year": 1995.0
    },
    {
      "title": "Y Tu Mam\u00e1 Tambi\u00e9n",
      "budget": 5000000,
      "revenue": 33616692,
      "vote_average": 7.3,
      "popularity": 16.890285,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Shaun of the Dead",
      "budget": 4000000,
      "revenue": 30039392,
      "vote_average": 7.5,
      "popularity": 49.12486,
      "genre": "Horror",
      "year": 2004.0
    },
    {
      "title": "Lone Star",
      "budget": 5000000,
      "revenue": 13269963,
      "vote_average": 6.9,
      "popularity": 5.960149,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Halloween 4: The Return of Michael Myers",
      "budget": 5000000,
      "revenue": 17768757,
      "vote_average": 5.9,
      "popularity": 9.302349,
      "genre": "Horror",
      "year": 1988.0
    },
    {
      "title": "Lone Wolf McQuade",
      "budget": 5000000,
      "revenue": 12232628,
      "vote_average": 5.5,
      "popularity": 8.452666,
      "genre": "Action",
      "year": 1983.0
    },
    {
      "title": "Apollo 18",
      "budget": 5000000,
      "revenue": 25562924,
      "vote_average": 5.0,
      "popularity": 17.028252,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Sunshine Cleaning",
      "budget": 5000000,
      "revenue": 16174377,
      "vote_average": 6.5,
      "popularity": 19.336367,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "No Escape",
      "budget": 5000000,
      "revenue": 54418872,
      "vote_average": 6.7,
      "popularity": 38.006982,
      "genre": "Action",
      "year": 2015.0
    },
    {
      "title": "Solomon and Sheba",
      "budget": 5000000,
      "revenue": 12200000,
      "vote_average": 5.4,
      "popularity": 0.835617,
      "genre": "Drama",
      "year": 1959.0
    },
    {
      "title": "Fifty Shades of Black",
      "budget": 20000000,
      "revenue": 21164799,
      "vote_average": 4.3,
      "popularity": 14.947588,
      "genre": "Romance",
      "year": 2016.0
    },
    {
      "title": "The Barbarian Invasions",
      "budget": 8000000,
      "revenue": 3432342,
      "vote_average": 6.7,
      "popularity": 3.03091,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Force 10 from Navarone",
      "budget": 5000000,
      "revenue": 7230000,
      "vote_average": 6.4,
      "popularity": 5.348446,
      "genre": "Action",
      "year": 1978.0
    },
    {
      "title": "Once Upon a Time in the West",
      "budget": 5000000,
      "revenue": 5321508,
      "vote_average": 8.1,
      "popularity": 49.333137,
      "genre": "Western",
      "year": 1968.0
    },
    {
      "title": "Made",
      "budget": 5000000,
      "revenue": 5476060,
      "vote_average": 6.3,
      "popularity": 4.149628,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "Moon",
      "budget": 5000000,
      "revenue": 9760104,
      "vote_average": 7.6,
      "popularity": 46.114184,
      "genre": "Science Fiction",
      "year": 2009.0
    },
    {
      "title": "Sea Rex 3D: Journey to a Prehistoric World",
      "budget": 5000000,
      "revenue": 4074023,
      "vote_average": 5.9,
      "popularity": 4.498368,
      "genre": "Documentary",
      "year": 2010.0
    },
    {
      "title": "The Sweet Hereafter",
      "budget": 5000000,
      "revenue": 3263585,
      "vote_average": 6.8,
      "popularity": 7.673124,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Of Gods and Men",
      "budget": 4000000,
      "revenue": 41424067,
      "vote_average": 6.5,
      "popularity": 4.992475,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Bottle Shock",
      "budget": 5000000,
      "revenue": 4040588,
      "vote_average": 6.6,
      "popularity": 6.174435,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Heavenly Creatures",
      "budget": 5000000,
      "revenue": 3049135,
      "vote_average": 7.0,
      "popularity": 8.753409,
      "genre": "Drama",
      "year": 1994.0
    },
    {
      "title": "90 Minutes in Heaven",
      "budget": 5000000,
      "revenue": 4842699,
      "vote_average": 5.4,
      "popularity": 3.943706,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Everything Must Go",
      "budget": 5000000,
      "revenue": 2614773,
      "vote_average": 6.0,
      "popularity": 9.169411,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Zero Effect",
      "budget": 5000000,
      "revenue": 1980338,
      "vote_average": 6.0,
      "popularity": 2.732031,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "The Machinist",
      "budget": 5000000,
      "revenue": 8203235,
      "vote_average": 7.3,
      "popularity": 35.252056,
      "genre": "Thriller",
      "year": 2004.0
    },
    {
      "title": "Kill the Messenger",
      "budget": 5000000,
      "revenue": 2450846,
      "vote_average": 6.6,
      "popularity": 21.343093,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "Rabbit Hole",
      "budget": 5000000,
      "revenue": 5129058,
      "vote_average": 6.9,
      "popularity": 10.095184,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Party Monster",
      "budget": 5000000,
      "revenue": 742898,
      "vote_average": 5.9,
      "popularity": 4.129165,
      "genre": "Comedy",
      "year": 2003.0
    },
    {
      "title": "Green Room",
      "budget": 5000000,
      "revenue": 3220371,
      "vote_average": 6.7,
      "popularity": 30.001024,
      "genre": "Horror",
      "year": 2016.0
    },
    {
      "title": "Atlas Shrugged Part III: Who is John Galt?",
      "budget": 5000000,
      "revenue": 846704,
      "vote_average": 3.9,
      "popularity": 1.731035,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Bottle Rocket",
      "budget": 7000000,
      "revenue": 560069,
      "vote_average": 6.8,
      "popularity": 11.700578,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Tucker and Dale vs Evil",
      "budget": 5000000,
      "revenue": 5476793,
      "vote_average": 7.3,
      "popularity": 19.940245,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Visit",
      "budget": 5000000,
      "revenue": 98450062,
      "vote_average": 6.0,
      "popularity": 38.94708,
      "genre": "Horror",
      "year": 2015.0
    },
    {
      "title": "Redacted",
      "budget": 5000000,
      "revenue": 782102,
      "vote_average": 6.2,
      "popularity": 3.792015,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Soul Kitchen",
      "budget": 5000000,
      "revenue": 17872796,
      "vote_average": 7.1,
      "popularity": 5.461487,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Sling Blade",
      "budget": 1000000,
      "revenue": 24475416,
      "vote_average": 7.4,
      "popularity": 14.805264,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "The Awakening",
      "budget": 4798235,
      "revenue": 209696,
      "vote_average": 6.3,
      "popularity": 25.30216,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Hostel",
      "budget": 4800000,
      "revenue": 80578934,
      "vote_average": 5.7,
      "popularity": 38.83192,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Take Shelter",
      "budget": 5000000,
      "revenue": 3099314,
      "vote_average": 7.1,
      "popularity": 19.807295,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "The Texas Chainsaw Massacre 2",
      "budget": 4700000,
      "revenue": 8025872,
      "vote_average": 5.9,
      "popularity": 9.617777,
      "genre": "Horror",
      "year": 1986.0
    },
    {
      "title": "Pat Garrett & Billy the Kid",
      "budget": 4638783,
      "revenue": 11000000,
      "vote_average": 7.2,
      "popularity": 4.495256,
      "genre": "Western",
      "year": 1973.0
    },
    {
      "title": "Only God Forgives",
      "budget": 4800000,
      "revenue": 10337387,
      "vote_average": 5.6,
      "popularity": 35.754865,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Police Academy",
      "budget": 4500000,
      "revenue": 146198896,
      "vote_average": 6.5,
      "popularity": 15.002502,
      "genre": "Comedy",
      "year": 1984.0
    },
    {
      "title": "The Blue Lagoon",
      "budget": 4500000,
      "revenue": 58853106,
      "vote_average": 5.8,
      "popularity": 22.585384,
      "genre": "Romance",
      "year": 1980.0
    },
    {
      "title": "Four Weddings and a Funeral",
      "budget": 6000000,
      "revenue": 254700832,
      "vote_average": 6.6,
      "popularity": 29.834065,
      "genre": "Comedy",
      "year": 1994.0
    },
    {
      "title": "Fast Times at Ridgemont High",
      "budget": 4500000,
      "revenue": 27092880,
      "vote_average": 7.0,
      "popularity": 20.403344,
      "genre": "Comedy",
      "year": 1982.0
    },
    {
      "title": "Moby Dick",
      "budget": 4500000,
      "revenue": 10400000,
      "vote_average": 6.9,
      "popularity": 5.224593,
      "genre": "Adventure",
      "year": 1956.0
    },
    {
      "title": "25th Hour",
      "budget": 15000000,
      "revenue": 13060843,
      "vote_average": 7.2,
      "popularity": 30.196039,
      "genre": "Crime",
      "year": 2002.0
    },
    {
      "title": "Bound",
      "budget": 4500000,
      "revenue": 7011317,
      "vote_average": 6.9,
      "popularity": 15.359952,
      "genre": "Crime",
      "year": 1996.0
    },
    {
      "title": "Requiem for a Dream",
      "budget": 4500000,
      "revenue": 7390108,
      "vote_average": 7.9,
      "popularity": 11.573034,
      "genre": "Crime",
      "year": 2000.0
    },
    {
      "title": "Moms' Night Out",
      "budget": 5000000,
      "revenue": 10429707,
      "vote_average": 5.5,
      "popularity": 10.274542,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Donnie Darko",
      "budget": 6000000,
      "revenue": 1270522,
      "vote_average": 7.7,
      "popularity": 61.210016,
      "genre": "Fantasy",
      "year": 2001.0
    },
    {
      "title": "Life During Wartime",
      "budget": 4500000,
      "revenue": 744816,
      "vote_average": 6.3,
      "popularity": 3.108881,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "After.Life",
      "budget": 4500000,
      "revenue": 3606395,
      "vote_average": 5.4,
      "popularity": 14.570359,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "One Flew Over the Cuckoo's Nest",
      "budget": 3000000,
      "revenue": 108981275,
      "vote_average": 8.2,
      "popularity": 127.525581,
      "genre": "Drama",
      "year": 1975.0
    },
    {
      "title": "Airlift",
      "budget": 4500000,
      "revenue": 32000000,
      "vote_average": 7.3,
      "popularity": 2.551559,
      "genre": "Thriller",
      "year": 2016.0
    },
    {
      "title": "The Sweeney",
      "budget": 3730500,
      "revenue": 6294161,
      "vote_average": 5.7,
      "popularity": 6.938854,
      "genre": "Action",
      "year": 2012.0
    },
    {
      "title": "Whale Rider",
      "budget": 8000000,
      "revenue": 41400000,
      "vote_average": 7.1,
      "popularity": 12.439495,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Night Watch",
      "budget": 4200000,
      "revenue": 32000000,
      "vote_average": 6.3,
      "popularity": 12.540624,
      "genre": "Fantasy",
      "year": 2004.0
    },
    {
      "title": "The Crying Game",
      "budget": 3705538,
      "revenue": 62548947,
      "vote_average": 6.9,
      "popularity": 8.839651,
      "genre": "Romance",
      "year": 1992.0
    },
    {
      "title": "Porky's",
      "budget": 4000000,
      "revenue": 125728258,
      "vote_average": 6.1,
      "popularity": 12.891276,
      "genre": "Comedy",
      "year": 1981.0
    },
    {
      "title": "Night of the Living Dead",
      "budget": 114000,
      "revenue": 30000000,
      "vote_average": 7.5,
      "popularity": 25.666029,
      "genre": "Horror",
      "year": 1968.0
    },
    {
      "title": "Lost in Translation",
      "budget": 4000000,
      "revenue": 119723856,
      "vote_average": 7.3,
      "popularity": 45.66662,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Annie Hall",
      "budget": 4000000,
      "revenue": 38251425,
      "vote_average": 7.8,
      "popularity": 35.892034,
      "genre": "Comedy",
      "year": 1977.0
    },
    {
      "title": "The Greatest Show on Earth",
      "budget": 4000000,
      "revenue": 36000000,
      "vote_average": 6.6,
      "popularity": 8.988455,
      "genre": "Action",
      "year": 1952.0
    },
    {
      "title": "Monster's Ball",
      "budget": 4000000,
      "revenue": 44909486,
      "vote_average": 6.5,
      "popularity": 14.042041,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Maggie",
      "budget": 4000000,
      "revenue": 187112,
      "vote_average": 5.2,
      "popularity": 40.016306,
      "genre": "Horror",
      "year": 2015.0
    },
    {
      "title": "Leaving Las Vegas",
      "budget": 3600000,
      "revenue": 49800000,
      "vote_average": 7.1,
      "popularity": 22.030517,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "The Boy Next Door",
      "budget": 4000000,
      "revenue": 52425855,
      "vote_average": 4.1,
      "popularity": 24.161735,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Trapeze",
      "budget": 4000000,
      "revenue": 14400000,
      "vote_average": 6.4,
      "popularity": 1.379354,
      "genre": "Drama",
      "year": 1956.0
    },
    {
      "title": "The Kids Are All Right",
      "budget": 3500000,
      "revenue": 34705850,
      "vote_average": 6.5,
      "popularity": 15.338211,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "They Live",
      "budget": 4000000,
      "revenue": 13008928,
      "vote_average": 7.1,
      "popularity": 29.852608,
      "genre": "Action",
      "year": 1988.0
    },
    {
      "title": "The Great Escape",
      "budget": 4000000,
      "revenue": 11744471,
      "vote_average": 7.8,
      "popularity": 35.061467,
      "genre": "Adventure",
      "year": 1963.0
    },
    {
      "title": "The Last Exorcism Part II",
      "budget": 5000000,
      "revenue": 15179302,
      "vote_average": 4.4,
      "popularity": 10.605752,
      "genre": "Horror",
      "year": 2013.0
    },
    {
      "title": "Boyhood",
      "budget": 4000000,
      "revenue": 44349000,
      "vote_average": 7.5,
      "popularity": 43.40352,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Scoop",
      "budget": 4000000,
      "revenue": 31584901,
      "vote_average": 6.4,
      "popularity": 17.229537,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "The Wash",
      "budget": 7000000,
      "revenue": 10229331,
      "vote_average": 5.3,
      "popularity": 2.453459,
      "genre": "Action",
      "year": 2001.0
    },
    {
      "title": "3 Strikes",
      "budget": 6000000,
      "revenue": 9000000,
      "vote_average": 5.9,
      "popularity": 1.433692,
      "genre": "Action",
      "year": 2000.0
    },
    {
      "title": "The Misfits",
      "budget": 4000000,
      "revenue": 8200000,
      "vote_average": 6.8,
      "popularity": 2.930058,
      "genre": "Drama",
      "year": 1961.0
    },
    {
      "title": "Topaz",
      "budget": 4000000,
      "revenue": 6000000,
      "vote_average": 6.1,
      "popularity": 5.975604,
      "genre": "Action",
      "year": 1969.0
    },
    {
      "title": "Let's Go to Prison",
      "budget": 4000000,
      "revenue": 4630045,
      "vote_average": 5.5,
      "popularity": 4.59841,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Four Rooms",
      "budget": 4000000,
      "revenue": 4300000,
      "vote_average": 6.5,
      "popularity": 22.87623,
      "genre": "Crime",
      "year": 1995.0
    },
    {
      "title": "Secretary",
      "budget": 4000000,
      "revenue": 9304609,
      "vote_average": 6.7,
      "popularity": 19.107285,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Talk Radio",
      "budget": 4000000,
      "revenue": 3468572,
      "vote_average": 6.7,
      "popularity": 4.541908,
      "genre": "Drama",
      "year": 1988.0
    },
    {
      "title": "You Kill Me",
      "budget": 4000000,
      "revenue": 2426851,
      "vote_average": 6.2,
      "popularity": 6.091951,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Red State",
      "budget": 4000000,
      "revenue": 1104682,
      "vote_average": 5.9,
      "popularity": 12.062371,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "Mirrormask",
      "budget": 4000000,
      "revenue": 866999,
      "vote_average": 6.6,
      "popularity": 7.758188,
      "genre": "Fantasy",
      "year": 2005.0
    },
    {
      "title": "Joe",
      "budget": 4000000,
      "revenue": 2365467,
      "vote_average": 6.5,
      "popularity": 22.987897,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "Shooting Fish",
      "budget": 3000000,
      "revenue": 302204,
      "vote_average": 7.0,
      "popularity": 1.204941,
      "genre": "Crime",
      "year": 1997.0
    },
    {
      "title": "Prison",
      "budget": 1300000,
      "revenue": 354704,
      "vote_average": 6.7,
      "popularity": 7.605291,
      "genre": "Crime",
      "year": 1988.0
    },
    {
      "title": "Trust",
      "budget": 9500000,
      "revenue": 120000,
      "vote_average": 6.6,
      "popularity": 21.230737,
      "genre": "Crime",
      "year": 2010.0
    },
    {
      "title": "Adore",
      "budget": 16000000,
      "revenue": 318982,
      "vote_average": 6.1,
      "popularity": 18.790221,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Mondays in the Sun",
      "budget": 4000000,
      "revenue": 146402,
      "vote_average": 7.1,
      "popularity": 3.663108,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Another Happy Day",
      "budget": 4000000,
      "revenue": 355688,
      "vote_average": 6.2,
      "popularity": 3.238466,
      "genre": "Comedy",
      "year": 2011.0
    },
    {
      "title": "A Lonely Place to Die",
      "budget": 4000000,
      "revenue": 25345000,
      "vote_average": 6.2,
      "popularity": 8.30723,
      "genre": "Adventure",
      "year": 2011.0
    },
    {
      "title": "Hell's Angels",
      "budget": 3950000,
      "revenue": 8000000,
      "vote_average": 6.1,
      "popularity": 8.484123,
      "genre": "Action",
      "year": 1930.0
    },
    {
      "title": "A Man for All Seasons",
      "budget": 3900000,
      "revenue": 28350000,
      "vote_average": 7.5,
      "popularity": 9.541688,
      "genre": "Drama",
      "year": 1966.0
    },
    {
      "title": "Network",
      "budget": 3800000,
      "revenue": 23689877,
      "vote_average": 7.7,
      "popularity": 17.234745,
      "genre": "Drama",
      "year": 1976.0
    },
    {
      "title": "Gone with the Wind",
      "budget": 4000000,
      "revenue": 400176459,
      "vote_average": 7.7,
      "popularity": 48.98255,
      "genre": "Drama",
      "year": 1939.0
    },
    {
      "title": "Annie Get Your Gun",
      "budget": 3768785,
      "revenue": 8000000,
      "vote_average": 7.3,
      "popularity": 1.726175,
      "genre": "Action",
      "year": 1950.0
    },
    {
      "title": "Four Lions",
      "budget": 967686,
      "revenue": 4270000,
      "vote_average": 7.0,
      "popularity": 20.544999,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "The Pirate",
      "budget": 3700000,
      "revenue": 2956000,
      "vote_average": 6.6,
      "popularity": 0.90522,
      "genre": "Music",
      "year": 1948.0
    },
    {
      "title": "The History Boys",
      "budget": 4000000,
      "revenue": 13401952,
      "vote_average": 6.6,
      "popularity": 3.771652,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "Midnight Cowboy",
      "budget": 3600000,
      "revenue": 44785053,
      "vote_average": 7.4,
      "popularity": 21.119209,
      "genre": "Drama",
      "year": 1969.0
    },
    {
      "title": "The Full Monty",
      "budget": 3500000,
      "revenue": 257850122,
      "vote_average": 6.8,
      "popularity": 17.002623,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Airplane!",
      "budget": 3500000,
      "revenue": 83453539,
      "vote_average": 7.1,
      "popularity": 46.116885,
      "genre": "Comedy",
      "year": 1980.0
    },
    {
      "title": "Friday",
      "budget": 3500000,
      "revenue": 28215918,
      "vote_average": 7.0,
      "popularity": 25.5748,
      "genre": "Comedy",
      "year": 1995.0
    },
    {
      "title": "Menace II Society",
      "budget": 3500000,
      "revenue": 27900000,
      "vote_average": 7.2,
      "popularity": 3.418871,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "Creepshow 2",
      "budget": 3500000,
      "revenue": 14000000,
      "vote_average": 5.9,
      "popularity": 10.729884,
      "genre": "Horror",
      "year": 1987.0
    },
    {
      "title": "The Ballad of Cable Hogue",
      "budget": 3716946,
      "revenue": 5000000,
      "vote_average": 6.9,
      "popularity": 2.676535,
      "genre": "Action",
      "year": 1970.0
    },
    {
      "title": "In Cold Blood",
      "budget": 3500000,
      "revenue": 13007551,
      "vote_average": 7.4,
      "popularity": 7.821438,
      "genre": "Crime",
      "year": 1967.0
    },
    {
      "title": "The Nun's Story",
      "budget": 3500000,
      "revenue": 12800000,
      "vote_average": 7.4,
      "popularity": 3.281509,
      "genre": "Drama",
      "year": 1959.0
    },
    {
      "title": "Harper",
      "budget": 3500000,
      "revenue": 12000000,
      "vote_average": 6.2,
      "popularity": 2.938973,
      "genre": "Action",
      "year": 1966.0
    },
    {
      "title": "Frenzy",
      "budget": 3500000,
      "revenue": 12600000,
      "vote_average": 7.1,
      "popularity": 10.219942,
      "genre": "Crime",
      "year": 1972.0
    },
    {
      "title": "The Witch",
      "budget": 3500000,
      "revenue": 40423945,
      "vote_average": 6.3,
      "popularity": 50.319662,
      "genre": "Mystery",
      "year": 2016.0
    },
    {
      "title": "She's the One",
      "budget": 3500000,
      "revenue": 9482579,
      "vote_average": 5.7,
      "popularity": 8.406025,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "Gods and Monsters",
      "budget": 10000000,
      "revenue": 6451628,
      "vote_average": 6.8,
      "popularity": 5.588652,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "The Secret in Their Eyes",
      "budget": 2000000,
      "revenue": 33965843,
      "vote_average": 7.8,
      "popularity": 25.894065,
      "genre": "Crime",
      "year": 2009.0
    },
    {
      "title": "Evil Dead II",
      "budget": 3600000,
      "revenue": 5923044,
      "vote_average": 7.6,
      "popularity": 35.674774,
      "genre": "Horror",
      "year": 1987.0
    },
    {
      "title": "Troll Hunter",
      "budget": 3500000,
      "revenue": 4159678,
      "vote_average": 6.7,
      "popularity": 12.982319,
      "genre": "Fantasy",
      "year": 2010.0
    },
    {
      "title": "Winter Passing",
      "budget": 3500000,
      "revenue": 113783,
      "vote_average": 6.7,
      "popularity": 3.643608,
      "genre": "Comedy",
      "year": 2006.0
    },
    {
      "title": "High Anxiety",
      "budget": 3400000,
      "revenue": 31063038,
      "vote_average": 6.5,
      "popularity": 5.690619,
      "genre": "Comedy",
      "year": 1977.0
    },
    {
      "title": "March of the Penguins",
      "budget": 8000000,
      "revenue": 127392239,
      "vote_average": 6.9,
      "popularity": 17.537154,
      "genre": "Documentary",
      "year": 2005.0
    },
    {
      "title": "Margin Call",
      "budget": 3500000,
      "revenue": 19504039,
      "vote_average": 6.7,
      "popularity": 26.259389,
      "genre": "Thriller",
      "year": 2011.0
    },
    {
      "title": "Choke",
      "budget": 3000000,
      "revenue": 3830137,
      "vote_average": 6.0,
      "popularity": 11.637458,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "Whiplash",
      "budget": 3300000,
      "revenue": 13092000,
      "vote_average": 8.3,
      "popularity": 192.528841,
      "genre": "Drama",
      "year": 2014.0
    },
    {
      "title": "City of God",
      "budget": 3300000,
      "revenue": 30641770,
      "vote_average": 8.1,
      "popularity": 44.356711,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Human Traffic",
      "budget": 600000,
      "revenue": 4000000,
      "vote_average": 6.8,
      "popularity": 4.859873,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Hunt",
      "budget": 3800000,
      "revenue": 16800000,
      "vote_average": 7.9,
      "popularity": 21.826888,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Rosemary's Baby",
      "budget": 3200000,
      "revenue": 33395426,
      "vote_average": 7.5,
      "popularity": 26.180367,
      "genre": "Horror",
      "year": 1968.0
    },
    {
      "title": "The Man Who Shot Liberty Valance",
      "budget": 3200000,
      "revenue": 8000000,
      "vote_average": 7.4,
      "popularity": 11.735287,
      "genre": "Western",
      "year": 1962.0
    },
    {
      "title": "Beginners",
      "budget": 3200000,
      "revenue": 5332926,
      "vote_average": 6.8,
      "popularity": 11.933449,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Animal House",
      "budget": 2700000,
      "revenue": 141000000,
      "vote_average": 7.0,
      "popularity": 17.332585,
      "genre": "Comedy",
      "year": 1978.0
    },
    {
      "title": "Goldfinger",
      "budget": 2500000,
      "revenue": 124881062,
      "vote_average": 7.2,
      "popularity": 47.812466,
      "genre": "Adventure",
      "year": 1964.0
    },
    {
      "title": "It's a Wonderful Life",
      "budget": 3180000,
      "revenue": 9644124,
      "vote_average": 8.0,
      "popularity": 42.868495,
      "genre": "Drama",
      "year": 1946.0
    },
    {
      "title": "Trainspotting",
      "budget": 4000000,
      "revenue": 16491080,
      "vote_average": 7.8,
      "popularity": 63.513324,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Paranormal Activity 2",
      "budget": 3000000,
      "revenue": 177512032,
      "vote_average": 5.7,
      "popularity": 22.789649,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "Bowling for Columbine",
      "budget": 4000000,
      "revenue": 35564473,
      "vote_average": 7.3,
      "popularity": 11.414843,
      "genre": "Documentary",
      "year": 2002.0
    },
    {
      "title": "A Nightmare on Elm Street Part 2: Freddy's Revenge",
      "budget": 3000000,
      "revenue": 29999213,
      "vote_average": 5.7,
      "popularity": 21.607228,
      "genre": "Horror",
      "year": 1985.0
    },
    {
      "title": "A Room with a View",
      "budget": 3000000,
      "revenue": 20966644,
      "vote_average": 6.9,
      "popularity": 7.961559,
      "genre": "Drama",
      "year": 1985.0
    },
    {
      "title": "The Purge",
      "budget": 3000000,
      "revenue": 89328627,
      "vote_average": 6.0,
      "popularity": 54.403033,
      "genre": "Science Fiction",
      "year": 2013.0
    },
    {
      "title": "Sinister",
      "budget": 3000000,
      "revenue": 77712439,
      "vote_average": 6.7,
      "popularity": 41.045084,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "Martin Lawrence Live: Runteldat",
      "budget": 3000000,
      "revenue": 19184015,
      "vote_average": 5.0,
      "popularity": 0.295226,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Cat on a Hot Tin Roof",
      "budget": 3000000,
      "revenue": 17570324,
      "vote_average": 7.6,
      "popularity": 16.553594,
      "genre": "Drama",
      "year": 1958.0
    },
    {
      "title": "Beneath the Planet of the Apes",
      "budget": 3000000,
      "revenue": 18999718,
      "vote_average": 6.2,
      "popularity": 24.393296,
      "genre": "Adventure",
      "year": 1970.0
    },
    {
      "title": "Air Bud",
      "budget": 3000000,
      "revenue": 23144499,
      "vote_average": 5.3,
      "popularity": 11.241802,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Pok\u00e9mon: Spell of the Unknown",
      "budget": 16000000,
      "revenue": 68411275,
      "vote_average": 5.9,
      "popularity": 9.18885,
      "genre": "Adventure",
      "year": 2000.0
    },
    {
      "title": "Friday the 13th Part VI: Jason Lives",
      "budget": 3000000,
      "revenue": 19472057,
      "vote_average": 5.7,
      "popularity": 11.158167,
      "genre": "Horror",
      "year": 1986.0
    },
    {
      "title": "The Bridge on the River Kwai",
      "budget": 3000000,
      "revenue": 33300000,
      "vote_average": 7.7,
      "popularity": 23.109959,
      "genre": "Drama",
      "year": 1957.0
    },
    {
      "title": "Spaced Invaders",
      "budget": 3000000,
      "revenue": 15369573,
      "vote_average": 4.7,
      "popularity": 1.586598,
      "genre": "Comedy",
      "year": 1990.0
    },
    {
      "title": "Family Plot",
      "budget": 2000000,
      "revenue": 7900000,
      "vote_average": 6.7,
      "popularity": 3.832858,
      "genre": "Comedy",
      "year": 1976.0
    },
    {
      "title": "The Apartment",
      "budget": 3000000,
      "revenue": 25000000,
      "vote_average": 8.1,
      "popularity": 22.889294,
      "genre": "Comedy",
      "year": 1960.0
    },
    {
      "title": "Jason Goes to Hell: The Final Friday",
      "budget": 3000000,
      "revenue": 15938065,
      "vote_average": 4.2,
      "popularity": 10.341982,
      "genre": "Fantasy",
      "year": 1993.0
    },
    {
      "title": "Torn Curtain",
      "budget": 3000000,
      "revenue": 13000000,
      "vote_average": 6.4,
      "popularity": 7.924982,
      "genre": "Mystery",
      "year": 1966.0
    },
    {
      "title": "Dave Chappelle's Block Party",
      "budget": 3000000,
      "revenue": 11718595,
      "vote_average": 6.4,
      "popularity": 1.697846,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Elmer Gantry",
      "budget": 3000000,
      "revenue": 10400000,
      "vote_average": 7.3,
      "popularity": 6.734965,
      "genre": "Drama",
      "year": 1960.0
    },
    {
      "title": "Judgment at Nuremberg",
      "budget": 3000000,
      "revenue": 10000000,
      "vote_average": 7.6,
      "popularity": 13.338539,
      "genre": "Drama",
      "year": 1961.0
    },
    {
      "title": "Red River",
      "budget": 3000000,
      "revenue": 9012000,
      "vote_average": 7.3,
      "popularity": 5.344815,
      "genre": "Western",
      "year": 1948.0
    },
    {
      "title": "Before Midnight",
      "budget": 3000000,
      "revenue": 11176469,
      "vote_average": 7.4,
      "popularity": 23.299907,
      "genre": "Romance",
      "year": 2013.0
    },
    {
      "title": "Phantasm II",
      "budget": 3000000,
      "revenue": 7282851,
      "vote_average": 6.3,
      "popularity": 5.003615,
      "genre": "Action",
      "year": 1988.0
    },
    {
      "title": "Woman Thou Art Loosed",
      "budget": 3000000,
      "revenue": 6804016,
      "vote_average": 5.0,
      "popularity": 0.019984,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "East Is East",
      "budget": 3800000,
      "revenue": 28200000,
      "vote_average": 6.5,
      "popularity": 3.667372,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Kama Sutra - A Tale of Love",
      "budget": 3000000,
      "revenue": 4109095,
      "vote_average": 5.7,
      "popularity": 3.937939,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Willy Wonka & the Chocolate Factory",
      "budget": 3000000,
      "revenue": 4000000,
      "vote_average": 7.4,
      "popularity": 23.981601,
      "genre": "Family",
      "year": 1971.0
    },
    {
      "title": "Jawbreaker",
      "budget": 3000000,
      "revenue": 3076820,
      "vote_average": 5.9,
      "popularity": 4.337685,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Basquiat",
      "budget": 2962051,
      "revenue": 3011195,
      "vote_average": 6.6,
      "popularity": 3.636634,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Tsotsi",
      "budget": 3000000,
      "revenue": 9879971,
      "vote_average": 6.9,
      "popularity": 2.504169,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Happiness",
      "budget": 3000000,
      "revenue": 2807390,
      "vote_average": 7.4,
      "popularity": 10.757539,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Tusk",
      "budget": 2800000,
      "revenue": 1826705,
      "vote_average": 5.1,
      "popularity": 15.754614,
      "genre": "Comedy",
      "year": 2014.0
    },
    {
      "title": "Oldboy",
      "budget": 3000000,
      "revenue": 14980005,
      "vote_average": 8.0,
      "popularity": 56.76349,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Hobo with a Shotgun",
      "budget": 3000000,
      "revenue": 748453,
      "vote_average": 5.7,
      "popularity": 16.900433,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Fish Tank",
      "budget": 3000000,
      "revenue": 2357852,
      "vote_average": 6.9,
      "popularity": 12.68672,
      "genre": "Drama",
      "year": 2009.0
    },
    {
      "title": "Bachelorette",
      "budget": 3000000,
      "revenue": 11947954,
      "vote_average": 5.3,
      "popularity": 20.95282,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Demonic",
      "budget": 3000000,
      "revenue": 3387000,
      "vote_average": 4.9,
      "popularity": 12.564554,
      "genre": "Thriller",
      "year": 2015.0
    },
    {
      "title": "Point Blank",
      "budget": 2500000,
      "revenue": 3200000,
      "vote_average": 7.1,
      "popularity": 5.164423,
      "genre": "Action",
      "year": 1967.0
    },
    {
      "title": "Central Station",
      "budget": 2900000,
      "revenue": 5596708,
      "vote_average": 7.6,
      "popularity": 5.928937,
      "genre": "Drama",
      "year": 1998.0
    },
    {
      "title": "Pocketful of Miracles",
      "budget": 2900000,
      "revenue": 5000000,
      "vote_average": 7.3,
      "popularity": 3.370225,
      "genre": "Comedy",
      "year": 1961.0
    },
    {
      "title": "Freakonomics",
      "budget": 3000000,
      "revenue": 103735,
      "vote_average": 6.6,
      "popularity": 1.781462,
      "genre": "Documentary",
      "year": 2010.0
    },
    {
      "title": "Hustle & Flow",
      "budget": 8000000,
      "revenue": 23563727,
      "vote_average": 6.9,
      "popularity": 6.39503,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Some Like It Hot",
      "budget": 2883848,
      "revenue": 25000000,
      "vote_average": 8.0,
      "popularity": 39.30982,
      "genre": "Comedy",
      "year": 1959.0
    },
    {
      "title": "Friday the 13th Part VII: The New Blood",
      "budget": 2800000,
      "revenue": 19170001,
      "vote_average": 5.3,
      "popularity": 9.070842,
      "genre": "Horror",
      "year": 1988.0
    },
    {
      "title": "The Wizard of Oz",
      "budget": 2777000,
      "revenue": 33754967,
      "vote_average": 7.4,
      "popularity": 67.417542,
      "genre": "Adventure",
      "year": 1939.0
    },
    {
      "title": "Young Frankenstein",
      "budget": 2800000,
      "revenue": 86273333,
      "vote_average": 7.7,
      "popularity": 36.444894,
      "genre": "Comedy",
      "year": 1974.0
    },
    {
      "title": "Diary of the Dead",
      "budget": 2000000,
      "revenue": 5364858,
      "vote_average": 5.4,
      "popularity": 15.351412,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "The Black Stallion",
      "budget": 2700000,
      "revenue": 37799643,
      "vote_average": 7.0,
      "popularity": 11.35972,
      "genre": "Adventure",
      "year": 1979.0
    },
    {
      "title": "Donovan's Reef",
      "budget": 2686000,
      "revenue": 6600000,
      "vote_average": 6.0,
      "popularity": 1.897263,
      "genre": "Adventure",
      "year": 1963.0
    },
    {
      "title": "A Guy Named Joe",
      "budget": 2627000,
      "revenue": 5363000,
      "vote_average": 6.0,
      "popularity": 0.531444,
      "genre": "Drama",
      "year": 1944.0
    },
    {
      "title": "Blazing Saddles",
      "budget": 2600000,
      "revenue": 119500000,
      "vote_average": 7.2,
      "popularity": 22.793929,
      "genre": "Western",
      "year": 1974.0
    },
    {
      "title": "Friday the 13th: The Final Chapter",
      "budget": 2600000,
      "revenue": 32980880,
      "vote_average": 5.9,
      "popularity": 14.013414,
      "genre": "Horror",
      "year": 1984.0
    },
    {
      "title": "Ida",
      "budget": 2159280,
      "revenue": 10700000,
      "vote_average": 7.1,
      "popularity": 13.265432,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Riding Giants",
      "budget": 2600000,
      "revenue": 3166000,
      "vote_average": 7.6,
      "popularity": 0.895946,
      "genre": "Documentary",
      "year": 2004.0
    },
    {
      "title": "Timecrimes",
      "budget": 2600000,
      "revenue": 553198,
      "vote_average": 7.0,
      "popularity": 19.02965,
      "genre": "Science Fiction",
      "year": 2007.0
    },
    {
      "title": "Singin' in the Rain",
      "budget": 2540800,
      "revenue": 7200000,
      "vote_average": 7.8,
      "popularity": 36.556954,
      "genre": "Comedy",
      "year": 1952.0
    },
    {
      "title": "A Haunted House",
      "budget": 2500000,
      "revenue": 60141683,
      "vote_average": 5.4,
      "popularity": 18.661541,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "2016: Obama's America",
      "budget": 2500000,
      "revenue": 33400000,
      "vote_average": 4.6,
      "popularity": 0.973582,
      "genre": "Documentary",
      "year": 2012.0
    },
    {
      "title": "Halloween III: Season of the Witch",
      "budget": 2500000,
      "revenue": 14400000,
      "vote_average": 5.0,
      "popularity": 12.030456,
      "genre": "Horror",
      "year": 1982.0
    },
    {
      "title": "Escape from the Planet of the Apes",
      "budget": 2500000,
      "revenue": 12348905,
      "vote_average": 6.3,
      "popularity": 18.30961,
      "genre": "Action",
      "year": 1971.0
    },
    {
      "title": "Hud",
      "budget": 2500000,
      "revenue": 10000000,
      "vote_average": 7.5,
      "popularity": 6.82919,
      "genre": "Action",
      "year": 1963.0
    },
    {
      "title": "Garden State",
      "budget": 2500000,
      "revenue": 26781723,
      "vote_average": 7.1,
      "popularity": 30.583959,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Before Sunrise",
      "budget": 2500000,
      "revenue": 5535405,
      "vote_average": 7.7,
      "popularity": 23.672571,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "Robot & Frank",
      "budget": 2500000,
      "revenue": 3325038,
      "vote_average": 6.8,
      "popularity": 23.419061,
      "genre": "Science Fiction",
      "year": 2012.0
    },
    {
      "title": "The Spectacular Now",
      "budget": 2500000,
      "revenue": 6854611,
      "vote_average": 6.8,
      "popularity": 25.722747,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Sleep Dealer",
      "budget": 2500000,
      "revenue": 107559,
      "vote_average": 6.0,
      "popularity": 4.624691,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Super",
      "budget": 2500000,
      "revenue": 324138,
      "vote_average": 6.6,
      "popularity": 12.204569,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Get on the Bus",
      "budget": 2400000,
      "revenue": 5731103,
      "vote_average": 7.0,
      "popularity": 4.623059,
      "genre": "Drama",
      "year": 1996.0
    },
    {
      "title": "Idiocracy",
      "budget": 30000000,
      "revenue": 495303,
      "vote_average": 6.3,
      "popularity": 27.940093,
      "genre": "Adventure",
      "year": 2006.0
    },
    {
      "title": "This Is England",
      "budget": 2380000,
      "revenue": 8176544,
      "vote_average": 7.4,
      "popularity": 8.395624,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Bathing Beauty",
      "budget": 2361000,
      "revenue": 6892000,
      "vote_average": 7.0,
      "popularity": 0.628051,
      "genre": "Comedy",
      "year": 1944.0
    },
    {
      "title": "Show Boat",
      "budget": 2300000,
      "revenue": 11000000,
      "vote_average": 6.9,
      "popularity": 1.606314,
      "genre": "Music",
      "year": 1951.0
    },
    {
      "title": "Fantasia",
      "budget": 2280000,
      "revenue": 83320000,
      "vote_average": 7.2,
      "popularity": 32.875469,
      "genre": "Animation",
      "year": 1940.0
    },
    {
      "title": "Friday the 13th Part III",
      "budget": 4000000,
      "revenue": 36690067,
      "vote_average": 5.7,
      "popularity": 14.206525,
      "genre": "Horror",
      "year": 1982.0
    },
    {
      "title": "Friday the 13th: A New Beginning",
      "budget": 2200000,
      "revenue": 21930418,
      "vote_average": 5.1,
      "popularity": 12.639469,
      "genre": "Horror",
      "year": 1985.0
    },
    {
      "title": "The Valley of Decision",
      "budget": 2160000,
      "revenue": 9132000,
      "vote_average": 5.8,
      "popularity": 0.1813,
      "genre": "Drama",
      "year": 1945.0
    },
    {
      "title": "The Best Years of Our Lives",
      "budget": 2100000,
      "revenue": 23650000,
      "vote_average": 7.6,
      "popularity": 8.38717,
      "genre": "Drama",
      "year": 1946.0
    },
    {
      "title": "[REC]",
      "budget": 1500000,
      "revenue": 30448000,
      "vote_average": 7.1,
      "popularity": 31.691617,
      "genre": "Horror",
      "year": 2007.0
    },
    {
      "title": "From Russia with Love",
      "budget": 2000000,
      "revenue": 78898765,
      "vote_average": 6.9,
      "popularity": 41.298723,
      "genre": "Action",
      "year": 1963.0
    },
    {
      "title": "Sleeper",
      "budget": 2000000,
      "revenue": 18344729,
      "vote_average": 7.0,
      "popularity": 10.664202,
      "genre": "Comedy",
      "year": 1973.0
    },
    {
      "title": "It Follows",
      "budget": 2000000,
      "revenue": 14674076,
      "vote_average": 6.6,
      "popularity": 100.876794,
      "genre": "Horror",
      "year": 2015.0
    },
    {
      "title": "Everything You Always Wanted to Know About Sex *But Were Afraid to Ask",
      "budget": 2000000,
      "revenue": 18016290,
      "vote_average": 6.6,
      "popularity": 13.223111,
      "genre": "Comedy",
      "year": 1972.0
    },
    {
      "title": "To Kill a Mockingbird",
      "budget": 2000000,
      "revenue": 13129846,
      "vote_average": 8.0,
      "popularity": 22.139842,
      "genre": "Crime",
      "year": 1962.0
    },
    {
      "title": "Mad Max 2: The Road Warrior",
      "budget": 2000000,
      "revenue": 24600832,
      "vote_average": 7.3,
      "popularity": 37.117362,
      "genre": "Adventure",
      "year": 1981.0
    },
    {
      "title": "Boys Don't Cry",
      "budget": 2000000,
      "revenue": 11540607,
      "vote_average": 7.2,
      "popularity": 15.557144,
      "genre": "Crime",
      "year": 1999.0
    },
    {
      "title": "Silent House",
      "budget": 2000000,
      "revenue": 13101672,
      "vote_average": 5.2,
      "popularity": 11.66632,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "The Lives of Others",
      "budget": 2000000,
      "revenue": 70000000,
      "vote_average": 7.9,
      "popularity": 34.938177,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Courageous",
      "budget": 1000000,
      "revenue": 34522221,
      "vote_average": 6.8,
      "popularity": 5.961119,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Hustler",
      "budget": 2000000,
      "revenue": 7600000,
      "vote_average": 7.6,
      "popularity": 17.639478,
      "genre": "Drama",
      "year": 1961.0
    },
    {
      "title": "Boom Town",
      "budget": 2000000,
      "revenue": 9172000,
      "vote_average": 6.5,
      "popularity": 1.867004,
      "genre": "Adventure",
      "year": 1940.0
    },
    {
      "title": "The Triplets of Belleville",
      "budget": 8000000,
      "revenue": 1477676,
      "vote_average": 7.3,
      "popularity": 13.944645,
      "genre": "Adventure",
      "year": 2003.0
    },
    {
      "title": "Before Sunset",
      "budget": 2700000,
      "revenue": 15992615,
      "vote_average": 7.6,
      "popularity": 14.799323,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Amores perros",
      "budget": 2000000,
      "revenue": 20908467,
      "vote_average": 7.6,
      "popularity": 23.281616,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Thirteen",
      "budget": 2000000,
      "revenue": 4601043,
      "vote_average": 6.7,
      "popularity": 20.331593,
      "genre": "Crime",
      "year": 2003.0
    },
    {
      "title": "Gentleman's Agreement",
      "budget": 2000000,
      "revenue": 7800000,
      "vote_average": 6.8,
      "popularity": 5.381536,
      "genre": "Drama",
      "year": 1947.0
    },
    {
      "title": "Winter's Bone",
      "budget": 2000000,
      "revenue": 13831503,
      "vote_average": 6.8,
      "popularity": 20.834883,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Alexander's Ragtime Band",
      "budget": 2000000,
      "revenue": 4000000,
      "vote_average": 4.8,
      "popularity": 0.483974,
      "genre": "Drama",
      "year": 1938.0
    },
    {
      "title": "Inside Job",
      "budget": 2000000,
      "revenue": 7871522,
      "vote_average": 7.7,
      "popularity": 16.930914,
      "genre": "Documentary",
      "year": 2010.0
    },
    {
      "title": "We Are Your Friends",
      "budget": 6000000,
      "revenue": 11122090,
      "vote_average": 6.3,
      "popularity": 28.819424,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Harsh Times",
      "budget": 2000000,
      "revenue": 5967038,
      "vote_average": 6.3,
      "popularity": 12.999023,
      "genre": "Crime",
      "year": 2005.0
    },
    {
      "title": "Captive",
      "budget": 2000000,
      "revenue": 2801508,
      "vote_average": 5.6,
      "popularity": 6.728882,
      "genre": "Crime",
      "year": 2015.0
    },
    {
      "title": "Full Frontal",
      "budget": 2000000,
      "revenue": 2506446,
      "vote_average": 4.8,
      "popularity": 1.95686,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Shortbus",
      "budget": 2000000,
      "revenue": 5179037,
      "vote_average": 6.3,
      "popularity": 14.846001,
      "genre": "Romance",
      "year": 2006.0
    },
    {
      "title": "Waltz with Bashir",
      "budget": 2000000,
      "revenue": 11125849,
      "vote_average": 7.8,
      "popularity": 14.08251,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "The Book of Mormon Movie, Volume 1: The Journey",
      "budget": 2000000,
      "revenue": 1672730,
      "vote_average": 5.0,
      "popularity": 0.031947,
      "genre": "Other",
      "year": 2003.0
    },
    {
      "title": "No End in Sight",
      "budget": 2000000,
      "revenue": 1431623,
      "vote_average": 7.2,
      "popularity": 2.283796,
      "genre": "Documentary",
      "year": 2007.0
    },
    {
      "title": "The Diary of a Teenage Girl",
      "budget": 2000000,
      "revenue": 1477002,
      "vote_average": 6.8,
      "popularity": 18.224326,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Inside Deep Throat",
      "budget": 2000000,
      "revenue": 653621,
      "vote_average": 6.8,
      "popularity": 3.980072,
      "genre": "History",
      "year": 2005.0
    },
    {
      "title": "The Virginity Hit",
      "budget": 2000000,
      "revenue": 563706,
      "vote_average": 4.6,
      "popularity": 3.125382,
      "genre": "Comedy",
      "year": 2010.0
    },
    {
      "title": "Subway",
      "budget": 2000000,
      "revenue": 390659,
      "vote_average": 6.3,
      "popularity": 5.261065,
      "genre": "Action",
      "year": 1985.0
    },
    {
      "title": "Six-String Samurai",
      "budget": 2000000,
      "revenue": 124494,
      "vote_average": 5.8,
      "popularity": 1.892183,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "It's All Gone Pete Tong",
      "budget": 2000000,
      "revenue": 120620,
      "vote_average": 7.1,
      "popularity": 3.911445,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Saint John of Las Vegas",
      "budget": 3800000,
      "revenue": 111731,
      "vote_average": 5.9,
      "popularity": 2.559806,
      "genre": "Comedy",
      "year": 2009.0
    },
    {
      "title": "Stonewall",
      "budget": 13500000,
      "revenue": 187674,
      "vote_average": 5.2,
      "popularity": 5.16023,
      "genre": "Drama",
      "year": 2015.0
    },
    {
      "title": "Roadside Romeo",
      "budget": 7000000,
      "revenue": 1100000,
      "vote_average": 6.7,
      "popularity": 0.253595,
      "genre": "Animation",
      "year": 2008.0
    },
    {
      "title": "Sherrybaby",
      "budget": 2000000,
      "revenue": 622806,
      "vote_average": 6.3,
      "popularity": 4.261509,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Bananas",
      "budget": 2000000,
      "revenue": 11833696,
      "vote_average": 6.7,
      "popularity": 5.941852,
      "genre": "Comedy",
      "year": 1971.0
    },
    {
      "title": "Buried",
      "budget": 1987650,
      "revenue": 19152480,
      "vote_average": 6.6,
      "popularity": 32.841229,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "The Last Exorcism",
      "budget": 1800000,
      "revenue": 67738090,
      "vote_average": 5.6,
      "popularity": 14.838986,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "A Streetcar Named Desire",
      "budget": 1800000,
      "revenue": 8000000,
      "vote_average": 7.6,
      "popularity": 14.884756,
      "genre": "Drama",
      "year": 1951.0
    },
    {
      "title": "Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb",
      "budget": 1800000,
      "revenue": 9440272,
      "vote_average": 8.0,
      "popularity": 41.996783,
      "genre": "Drama",
      "year": 1964.0
    },
    {
      "title": "Beasts of the Southern Wild",
      "budget": 1800000,
      "revenue": 21107746,
      "vote_average": 6.8,
      "popularity": 12.471239,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Battle for the Planet of the Apes",
      "budget": 1700000,
      "revenue": 8844595,
      "vote_average": 5.5,
      "popularity": 13.315383,
      "genre": "Action",
      "year": 1973.0
    },
    {
      "title": "Higher Ground",
      "budget": 2000000,
      "revenue": 841733,
      "vote_average": 5.3,
      "popularity": 1.699101,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Hang 'em High",
      "budget": 1800000,
      "revenue": 6800000,
      "vote_average": 6.7,
      "popularity": 11.756943,
      "genre": "Western",
      "year": 1968.0
    },
    {
      "title": "Run Lola Run",
      "budget": 1530000,
      "revenue": 7267585,
      "vote_average": 7.2,
      "popularity": 27.36562,
      "genre": "Action",
      "year": 1998.0
    },
    {
      "title": "May",
      "budget": 500000,
      "revenue": 150277,
      "vote_average": 6.3,
      "popularity": 8.650779,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Conquest of the Planet of the Apes",
      "budget": 1700000,
      "revenue": 9700000,
      "vote_average": 6.1,
      "popularity": 18.828683,
      "genre": "Action",
      "year": 1972.0
    },
    {
      "title": "I Spit on Your Grave",
      "budget": 2000000,
      "revenue": 572809,
      "vote_average": 6.3,
      "popularity": 26.281839,
      "genre": "Thriller",
      "year": 2010.0
    },
    {
      "title": "Happy, Texas",
      "budget": 1700000,
      "revenue": 1943649,
      "vote_average": 5.5,
      "popularity": 2.079125,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "The Lunchbox",
      "budget": 1000000,
      "revenue": 4235151,
      "vote_average": 7.3,
      "popularity": 14.017809,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "You Can't Take It With You",
      "budget": 1644736,
      "revenue": 7433101,
      "vote_average": 7.2,
      "popularity": 3.426314,
      "genre": "Comedy",
      "year": 1938.0
    },
    {
      "title": "From Here to Eternity",
      "budget": 1650000,
      "revenue": 30500000,
      "vote_average": 7.2,
      "popularity": 6.915201,
      "genre": "War",
      "year": 1953.0
    },
    {
      "title": "She Wore a Yellow Ribbon",
      "budget": 1600000,
      "revenue": 5400000,
      "vote_average": 7.1,
      "popularity": 8.535178,
      "genre": "Western",
      "year": 1949.0
    },
    {
      "title": "The Conversation",
      "budget": 1600000,
      "revenue": 4420000,
      "vote_average": 7.5,
      "popularity": 20.810292,
      "genre": "Crime",
      "year": 1974.0
    },
    {
      "title": "Waitress",
      "budget": 2000000,
      "revenue": 22179430,
      "vote_average": 6.7,
      "popularity": 9.67299,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "Bloodsport",
      "budget": 1500000,
      "revenue": 11806119,
      "vote_average": 6.6,
      "popularity": 17.49699,
      "genre": "Action",
      "year": 1988.0
    },
    {
      "title": "Mr. Smith Goes to Washington",
      "budget": 1500000,
      "revenue": 9600000,
      "vote_average": 7.9,
      "popularity": 12.2624,
      "genre": "Comedy",
      "year": 1939.0
    },
    {
      "title": "Kids",
      "budget": 1500000,
      "revenue": 7412216,
      "vote_average": 6.8,
      "popularity": 13.291991,
      "genre": "Drama",
      "year": 1995.0
    },
    {
      "title": "The Squid and the Whale",
      "budget": 1500000,
      "revenue": 11098131,
      "vote_average": 6.9,
      "popularity": 13.788054,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "Kissing Jessica Stein",
      "budget": 1000000,
      "revenue": 10013424,
      "vote_average": 5.9,
      "popularity": 3.990215,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Spellbound",
      "budget": 1500000,
      "revenue": 7000000,
      "vote_average": 7.3,
      "popularity": 11.145915,
      "genre": "Drama",
      "year": 1945.0
    },
    {
      "title": "Buffalo '66",
      "budget": 1500000,
      "revenue": 2375097,
      "vote_average": 7.1,
      "popularity": 10.009994,
      "genre": "Romance",
      "year": 1998.0
    },
    {
      "title": "Insidious",
      "budget": 1500000,
      "revenue": 97009150,
      "vote_average": 6.8,
      "popularity": 58.594852,
      "genre": "Horror",
      "year": 2010.0
    },
    {
      "title": "Repo Man",
      "budget": 1500000,
      "revenue": 2300000,
      "vote_average": 6.7,
      "popularity": 11.35344,
      "genre": "Comedy",
      "year": 1984.0
    },
    {
      "title": "The Ballad of Jack and Rose",
      "budget": 1500000,
      "revenue": 712294,
      "vote_average": 6.5,
      "popularity": 3.618646,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The To Do List",
      "budget": 1500000,
      "revenue": 3566225,
      "vote_average": 5.5,
      "popularity": 15.017068,
      "genre": "Comedy",
      "year": 2013.0
    },
    {
      "title": "Killing Zoe",
      "budget": 1500000,
      "revenue": 418961,
      "vote_average": 6.1,
      "popularity": 5.817519,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "The Believer",
      "budget": 1500000,
      "revenue": 416925,
      "vote_average": 6.8,
      "popularity": 9.856826,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Session 9",
      "budget": 1500000,
      "revenue": 373967,
      "vote_average": 6.2,
      "popularity": 11.064228,
      "genre": "Horror",
      "year": 2001.0
    },
    {
      "title": "My Name Is Bruce",
      "budget": 1500000,
      "revenue": 173066,
      "vote_average": 5.9,
      "popularity": 7.5591,
      "genre": "Comedy",
      "year": 2007.0
    },
    {
      "title": "The Lords of Salem",
      "budget": 1500000,
      "revenue": 1165882,
      "vote_average": 5.1,
      "popularity": 14.504326,
      "genre": "Horror",
      "year": 2012.0
    },
    {
      "title": "Snow White and the Seven Dwarfs",
      "budget": 1488423,
      "revenue": 184925486,
      "vote_average": 6.9,
      "popularity": 80.171283,
      "genre": "Fantasy",
      "year": 1937.0
    },
    {
      "title": "Shalako",
      "budget": 1455000,
      "revenue": 2620000,
      "vote_average": 5.4,
      "popularity": 3.598457,
      "genre": "Western",
      "year": 1968.0
    },
    {
      "title": "Lock, Stock and Two Smoking Barrels",
      "budget": 1350000,
      "revenue": 3897569,
      "vote_average": 7.5,
      "popularity": 16.032594,
      "genre": "Comedy",
      "year": 1998.0
    },
    {
      "title": "Journey from the Fall",
      "budget": 1300000,
      "revenue": 639000,
      "vote_average": 5.0,
      "popularity": 0.072066,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Rebecca",
      "budget": 1288000,
      "revenue": 6000000,
      "vote_average": 7.7,
      "popularity": 18.426825,
      "genre": "Drama",
      "year": 1940.0
    },
    {
      "title": "Friday the 13th Part 2",
      "budget": 1250000,
      "revenue": 21722776,
      "vote_average": 6.0,
      "popularity": 16.517777,
      "genre": "Horror",
      "year": 1981.0
    },
    {
      "title": "The Lost Weekend",
      "budget": 1250000,
      "revenue": 11000000,
      "vote_average": 7.4,
      "popularity": 6.903314,
      "genre": "Drama",
      "year": 1945.0
    },
    {
      "title": "C.H.U.D.",
      "budget": 1250000,
      "revenue": 3412497,
      "vote_average": 5.3,
      "popularity": 4.45544,
      "genre": "Horror",
      "year": 1984.0
    },
    {
      "title": "Niagara",
      "budget": 1250000,
      "revenue": 8500000,
      "vote_average": 6.7,
      "popularity": 9.903992,
      "genre": "Crime",
      "year": 1953.0
    },
    {
      "title": "How Green Was My Valley",
      "budget": 1250000,
      "revenue": 6000000,
      "vote_average": 6.8,
      "popularity": 7.70019,
      "genre": "Drama",
      "year": 1941.0
    },
    {
      "title": "Saw",
      "budget": 1200000,
      "revenue": 103911669,
      "vote_average": 7.2,
      "popularity": 63.655973,
      "genre": "Horror",
      "year": 2004.0
    },
    {
      "title": "Super Troopers",
      "budget": 3000000,
      "revenue": 18492362,
      "vote_average": 6.6,
      "popularity": 16.312803,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "The Trouble with Harry",
      "budget": 1200000,
      "revenue": 7000000,
      "vote_average": 6.9,
      "popularity": 6.920873,
      "genre": "Comedy",
      "year": 1955.0
    },
    {
      "title": "Home Run",
      "budget": 1200000,
      "revenue": 2861020,
      "vote_average": 6.3,
      "popularity": 3.085411,
      "genre": "Drama",
      "year": 2013.0
    },
    {
      "title": "Reservoir Dogs",
      "budget": 1200000,
      "revenue": 14661007,
      "vote_average": 8.0,
      "popularity": 66.925866,
      "genre": "Crime",
      "year": 1992.0
    },
    {
      "title": "The Good, the Bad and the Ugly",
      "budget": 1200000,
      "revenue": 6000000,
      "vote_average": 8.1,
      "popularity": 88.377076,
      "genre": "Western",
      "year": 1966.0
    },
    {
      "title": "The Charge of the Light Brigade",
      "budget": 1200000,
      "revenue": 2736000,
      "vote_average": 6.8,
      "popularity": 2.968235,
      "genre": "Action",
      "year": 1936.0
    },
    {
      "title": "Airborne",
      "budget": 2600000,
      "revenue": 2850263,
      "vote_average": 6.1,
      "popularity": 8.001156,
      "genre": "Action",
      "year": 1993.0
    },
    {
      "title": "Waiting...",
      "budget": 3000000,
      "revenue": 18637690,
      "vote_average": 6.2,
      "popularity": 10.230583,
      "genre": "Comedy",
      "year": 2005.0
    },
    {
      "title": "From a Whisper to a Scream",
      "budget": 1100000,
      "revenue": 1400000,
      "vote_average": 6.8,
      "popularity": 1.220072,
      "genre": "Comedy",
      "year": 1987.0
    },
    {
      "title": "The Raid",
      "budget": 1100000,
      "revenue": 4105187,
      "vote_average": 7.3,
      "popularity": 40.285095,
      "genre": "Action",
      "year": 2011.0
    },
    {
      "title": "Casablanca",
      "budget": 878000,
      "revenue": 10462500,
      "vote_average": 7.9,
      "popularity": 43.729123,
      "genre": "Drama",
      "year": 1942.0
    },
    {
      "title": "Rocky",
      "budget": 1000000,
      "revenue": 117235147,
      "vote_average": 7.5,
      "popularity": 72.19808,
      "genre": "Drama",
      "year": 1976.0
    },
    {
      "title": "Tom Jones",
      "budget": 1000000,
      "revenue": 37600000,
      "vote_average": 6.1,
      "popularity": 2.833166,
      "genre": "Adventure",
      "year": 1963.0
    },
    {
      "title": "Unfriended",
      "budget": 1000000,
      "revenue": 62882090,
      "vote_average": 5.5,
      "popularity": 41.972329,
      "genre": "Horror",
      "year": 2015.0
    },
    {
      "title": "Taxi Driver",
      "budget": 1300000,
      "revenue": 28262574,
      "vote_average": 8.0,
      "popularity": 58.845025,
      "genre": "Crime",
      "year": 1976.0
    },
    {
      "title": "The Howling",
      "budget": 1000000,
      "revenue": 17985893,
      "vote_average": 6.4,
      "popularity": 6.532855,
      "genre": "Drama",
      "year": 1981.0
    },
    {
      "title": "Dr. No",
      "budget": 950000,
      "revenue": 59600000,
      "vote_average": 6.9,
      "popularity": 48.901542,
      "genre": "Adventure",
      "year": 1962.0
    },
    {
      "title": "Hellraiser",
      "budget": 1000000,
      "revenue": 14564027,
      "vote_average": 6.9,
      "popularity": 22.583834,
      "genre": "Horror",
      "year": 1987.0
    },
    {
      "title": "God's Not Dead 2",
      "budget": 5000000,
      "revenue": 23507567,
      "vote_average": 5.7,
      "popularity": 6.96858,
      "genre": "Drama",
      "year": 2016.0
    },
    {
      "title": "Cry_Wolf",
      "budget": 1000000,
      "revenue": 10047674,
      "vote_average": 5.6,
      "popularity": 6.926926,
      "genre": "Horror",
      "year": 2005.0
    },
    {
      "title": "Godzilla 2000",
      "budget": 1000000,
      "revenue": 10037390,
      "vote_average": 5.9,
      "popularity": 3.322721,
      "genre": "Adventure",
      "year": 1999.0
    },
    {
      "title": "Blue Valentine",
      "budget": 3500000,
      "revenue": 16566240,
      "vote_average": 6.9,
      "popularity": 26.881611,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Transamerica",
      "budget": 1000000,
      "revenue": 13350369,
      "vote_average": 6.9,
      "popularity": 9.773398,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Devil Inside",
      "budget": 1000000,
      "revenue": 101758490,
      "vote_average": 4.6,
      "popularity": 13.152822,
      "genre": "Thriller",
      "year": 2012.0
    },
    {
      "title": "Beyond the Valley of the Dolls",
      "budget": 2090000,
      "revenue": 40000000,
      "vote_average": 6.6,
      "popularity": 4.289003,
      "genre": "Comedy",
      "year": 1970.0
    },
    {
      "title": "Love Me Tender",
      "budget": 1000000,
      "revenue": 9000000,
      "vote_average": 5.5,
      "popularity": 1.444258,
      "genre": "Drama",
      "year": 1956.0
    },
    {
      "title": "An Inconvenient Truth",
      "budget": 1000000,
      "revenue": 46243000,
      "vote_average": 6.7,
      "popularity": 14.139004,
      "genre": "Documentary",
      "year": 2006.0
    },
    {
      "title": "Sands of Iwo Jima",
      "budget": 1000000,
      "revenue": 7800000,
      "vote_average": 6.2,
      "popularity": 3.851,
      "genre": "Action",
      "year": 1949.0
    },
    {
      "title": "The Green Inferno",
      "budget": 5000000,
      "revenue": 6833445,
      "vote_average": 5.0,
      "popularity": 17.845161,
      "genre": "Action",
      "year": 2014.0
    },
    {
      "title": "The Sessions",
      "budget": 1000000,
      "revenue": 9138338,
      "vote_average": 6.6,
      "popularity": 9.115486,
      "genre": "Drama",
      "year": 2012.0
    },
    {
      "title": "Two Girls and a Guy",
      "budget": 1000000,
      "revenue": 2057193,
      "vote_average": 5.4,
      "popularity": 4.86805,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Who Killed the Electric Car?",
      "budget": 1000000,
      "revenue": 1678874,
      "vote_average": 7.2,
      "popularity": 5.323184,
      "genre": "Documentary",
      "year": 2006.0
    },
    {
      "title": "The Broken Hearts Club: A Romantic Comedy",
      "budget": 1000000,
      "revenue": 1744858,
      "vote_average": 6.3,
      "popularity": 3.424158,
      "genre": "Comedy",
      "year": 2000.0
    },
    {
      "title": "Brigham City",
      "budget": 1000000,
      "revenue": 852206,
      "vote_average": 7.3,
      "popularity": 0.280083,
      "genre": "Crime",
      "year": 2001.0
    },
    {
      "title": "Fiza",
      "budget": 1000000,
      "revenue": 623791,
      "vote_average": 6.1,
      "popularity": 0.043023,
      "genre": "Drama",
      "year": 2000.0
    },
    {
      "title": "Blue Car",
      "budget": 1000000,
      "revenue": 464000,
      "vote_average": 6.7,
      "popularity": 0.672695,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "The Act of Killing",
      "budget": 1000000,
      "revenue": 444575,
      "vote_average": 7.5,
      "popularity": 8.887411,
      "genre": "Documentary",
      "year": 2012.0
    },
    {
      "title": "Taxi to the Dark Side",
      "budget": 1000000,
      "revenue": 274661,
      "vote_average": 6.6,
      "popularity": 0.748565,
      "genre": "Documentary",
      "year": 2007.0
    },
    {
      "title": "Charly",
      "budget": 950000,
      "revenue": 814666,
      "vote_average": 6.6,
      "popularity": 0.178689,
      "genre": "Drama",
      "year": 1968.0
    },
    {
      "title": "On the Waterfront",
      "budget": 910000,
      "revenue": 9600000,
      "vote_average": 8.0,
      "popularity": 16.015599,
      "genre": "Crime",
      "year": 1954.0
    },
    {
      "title": "4 Months, 3 Weeks and 2 Days",
      "budget": 852510,
      "revenue": 1185783,
      "vote_average": 7.3,
      "popularity": 9.270133,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Hard Candy",
      "budget": 950000,
      "revenue": 7022209,
      "vote_average": 6.8,
      "popularity": 25.918007,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "The Quiet",
      "budget": 900000,
      "revenue": 381420,
      "vote_average": 6.1,
      "popularity": 4.0971,
      "genre": "Drama",
      "year": 2005.0
    },
    {
      "title": "Bambi",
      "budget": 858000,
      "revenue": 267447150,
      "vote_average": 6.8,
      "popularity": 47.651878,
      "genre": "Animation",
      "year": 1942.0
    },
    {
      "title": "Latter Days",
      "budget": 850000,
      "revenue": 819939,
      "vote_average": 6.7,
      "popularity": 5.424916,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "For a Good Time, Call...",
      "budget": 850000,
      "revenue": 1243961,
      "vote_average": 5.8,
      "popularity": 14.238376,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Ruby in Paradise",
      "budget": 800000,
      "revenue": 1001437,
      "vote_average": 5.6,
      "popularity": 0.59424,
      "genre": "Drama",
      "year": 1993.0
    },
    {
      "title": "Raising Victor Vargas",
      "budget": 800000,
      "revenue": 2816116,
      "vote_average": 7.8,
      "popularity": 3.643662,
      "genre": "Drama",
      "year": 2002.0
    },
    {
      "title": "Dead Snow",
      "budget": 800000,
      "revenue": 1984662,
      "vote_average": 6.1,
      "popularity": 11.205726,
      "genre": "Horror",
      "year": 2009.0
    },
    {
      "title": "American Graffiti",
      "budget": 777000,
      "revenue": 140000000,
      "vote_average": 6.9,
      "popularity": 19.326115,
      "genre": "Comedy",
      "year": 1973.0
    },
    {
      "title": "Safety Not Guaranteed",
      "budget": 750000,
      "revenue": 4007792,
      "vote_average": 6.8,
      "popularity": 25.186002,
      "genre": "Comedy",
      "year": 2012.0
    },
    {
      "title": "Kill List",
      "budget": 500000,
      "revenue": 171760,
      "vote_average": 6.0,
      "popularity": 12.203041,
      "genre": "Horror",
      "year": 2011.0
    },
    {
      "title": "High Noon",
      "budget": 730000,
      "revenue": 8000000,
      "vote_average": 7.6,
      "popularity": 18.644023,
      "genre": "Western",
      "year": 1952.0
    },
    {
      "title": "Hoop Dreams",
      "budget": 700000,
      "revenue": 7830611,
      "vote_average": 7.7,
      "popularity": 9.188431,
      "genre": "Documentary",
      "year": 1994.0
    },
    {
      "title": "L.I.E.",
      "budget": 700000,
      "revenue": 1667192,
      "vote_average": 6.7,
      "popularity": 7.731064,
      "genre": "Drama",
      "year": 2001.0
    },
    {
      "title": "Half Nelson",
      "budget": 700000,
      "revenue": 4911725,
      "vote_average": 6.5,
      "popularity": 12.378031,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "Top Hat",
      "budget": 609000,
      "revenue": 3202000,
      "vote_average": 7.4,
      "popularity": 3.898498,
      "genre": "Comedy",
      "year": 1935.0
    },
    {
      "title": "Woodstock",
      "budget": 600000,
      "revenue": 34505110,
      "vote_average": 7.1,
      "popularity": 3.409764,
      "genre": "History",
      "year": 1970.0
    },
    {
      "title": "A Hard Day's Night",
      "budget": 560000,
      "revenue": 12299668,
      "vote_average": 7.3,
      "popularity": 10.730056,
      "genre": "Comedy",
      "year": 1964.0
    },
    {
      "title": "Fireproof",
      "budget": 500000,
      "revenue": 33456317,
      "vote_average": 7.0,
      "popularity": 6.093989,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Open Water",
      "budget": 130000,
      "revenue": 54667954,
      "vote_average": 5.4,
      "popularity": 15.611857,
      "genre": "Drama",
      "year": 2004.0
    },
    {
      "title": "Kingdom of the Spiders",
      "budget": 500000,
      "revenue": 17000000,
      "vote_average": 5.7,
      "popularity": 2.537032,
      "genre": "Horror",
      "year": 1977.0
    },
    {
      "title": "The Station Agent",
      "budget": 500000,
      "revenue": 8679814,
      "vote_average": 7.4,
      "popularity": 11.578545,
      "genre": "Drama",
      "year": 2003.0
    },
    {
      "title": "Beyond the Mat",
      "budget": 2053648,
      "revenue": 500000,
      "vote_average": 7.8,
      "popularity": 2.778633,
      "genre": "Documentary",
      "year": 1999.0
    },
    {
      "title": "Sholem Aleichem: Laughing In The Darkness",
      "budget": 500000,
      "revenue": 845188,
      "vote_average": 7.0,
      "popularity": 0.109579,
      "genre": "Documentary",
      "year": 2012.0
    },
    {
      "title": "Mean Creek",
      "budget": 500000,
      "revenue": 603943,
      "vote_average": 6.9,
      "popularity": 8.519202,
      "genre": "Crime",
      "year": 2004.0
    },
    {
      "title": "Seven Samurai",
      "budget": 2000000,
      "revenue": 271841,
      "vote_average": 8.2,
      "popularity": 39.756748,
      "genre": "Action",
      "year": 1954.0
    },
    {
      "title": "Monsters",
      "budget": 500000,
      "revenue": 4242978,
      "vote_average": 6.2,
      "popularity": 26.406001,
      "genre": "Drama",
      "year": 2010.0
    },
    {
      "title": "Conversations with Other Women",
      "budget": 450000,
      "revenue": 973525,
      "vote_average": 6.2,
      "popularity": 4.442355,
      "genre": "Drama",
      "year": 2006.0
    },
    {
      "title": "42nd Street",
      "budget": 439000,
      "revenue": 2281000,
      "vote_average": 6.1,
      "popularity": 1.933366,
      "genre": "Music",
      "year": 1933.0
    },
    {
      "title": "Napoleon Dynamite",
      "budget": 400000,
      "revenue": 46118097,
      "vote_average": 6.7,
      "popularity": 23.603514,
      "genre": "Comedy",
      "year": 2004.0
    },
    {
      "title": "Monty Python and the Holy Grail",
      "budget": 400000,
      "revenue": 5028948,
      "vote_average": 7.8,
      "popularity": 64.782984,
      "genre": "Adventure",
      "year": 1975.0
    },
    {
      "title": "What Happens in Vegas",
      "budget": 35000000,
      "revenue": 170000000,
      "vote_average": 5.8,
      "popularity": 38.100488,
      "genre": "Comedy",
      "year": 2008.0
    },
    {
      "title": "My Beautiful Laundrette",
      "budget": 860000,
      "revenue": 2451545,
      "vote_average": 6.6,
      "popularity": 3.703005,
      "genre": "Romance",
      "year": 1985.0
    },
    {
      "title": "Intolerance",
      "budget": 385907,
      "revenue": 8394751,
      "vote_average": 7.4,
      "popularity": 3.232447,
      "genre": "Drama",
      "year": 1916.0
    },
    {
      "title": "The Broadway Melody",
      "budget": 379000,
      "revenue": 4358000,
      "vote_average": 5.0,
      "popularity": 0.968865,
      "genre": "Drama",
      "year": 1929.0
    },
    {
      "title": "The Evil Dead",
      "budget": 350000,
      "revenue": 29400000,
      "vote_average": 7.3,
      "popularity": 35.037625,
      "genre": "Horror",
      "year": 1981.0
    },
    {
      "title": "Murderball",
      "budget": 300000,
      "revenue": 1750211,
      "vote_average": 6.9,
      "popularity": 1.085909,
      "genre": "Documentary",
      "year": 2005.0
    },
    {
      "title": "12 Angry Men",
      "budget": 350000,
      "revenue": 1000000,
      "vote_average": 8.2,
      "popularity": 59.259204,
      "genre": "Drama",
      "year": 1957.0
    },
    {
      "title": "It Happened One Night",
      "budget": 325000,
      "revenue": 4500000,
      "vote_average": 7.7,
      "popularity": 11.871424,
      "genre": "Comedy",
      "year": 1934.0
    },
    {
      "title": "Tupac: Resurrection",
      "budget": 300000,
      "revenue": 7808524,
      "vote_average": 8.0,
      "popularity": 1.314576,
      "genre": "Music",
      "year": 2003.0
    },
    {
      "title": "Tumbleweeds",
      "budget": 312000,
      "revenue": 1281176,
      "vote_average": 6.2,
      "popularity": 1.505703,
      "genre": "Comedy",
      "year": 1999.0
    },
    {
      "title": "Ayurveda: Art of Being",
      "budget": 300000,
      "revenue": 2074000,
      "vote_average": 5.5,
      "popularity": 0.055868,
      "genre": "Documentary",
      "year": 2001.0
    },
    {
      "title": "Death Race 2000",
      "budget": 300000,
      "revenue": 8000000,
      "vote_average": 5.9,
      "popularity": 6.473667,
      "genre": "Action",
      "year": 1975.0
    },
    {
      "title": "Chasing Amy",
      "budget": 250000,
      "revenue": 12021272,
      "vote_average": 6.7,
      "popularity": 20.601483,
      "genre": "Comedy",
      "year": 1997.0
    },
    {
      "title": "Lovely & Amazing",
      "budget": 250000,
      "revenue": 4186931,
      "vote_average": 6.3,
      "popularity": 1.45917,
      "genre": "Comedy",
      "year": 2001.0
    },
    {
      "title": "Cube",
      "budget": 250000,
      "revenue": 501818,
      "vote_average": 6.9,
      "popularity": 44.656151,
      "genre": "Thriller",
      "year": 1997.0
    },
    {
      "title": "Like Crazy",
      "budget": 250000,
      "revenue": 3542353,
      "vote_average": 6.4,
      "popularity": 21.825564,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Big Parade",
      "budget": 245000,
      "revenue": 22000000,
      "vote_average": 7.0,
      "popularity": 0.785744,
      "genre": "Drama",
      "year": 1925.0
    },
    {
      "title": "Bronson",
      "budget": 230000,
      "revenue": 2260712,
      "vote_average": 6.9,
      "popularity": 18.450613,
      "genre": "Drama",
      "year": 2008.0
    },
    {
      "title": "Burn",
      "budget": 225000,
      "revenue": 111300,
      "vote_average": 6.9,
      "popularity": 0.126676,
      "genre": "Foreign",
      "year": 2012.0
    },
    {
      "title": "The Beast from 20,000 Fathoms",
      "budget": 210000,
      "revenue": 5000000,
      "vote_average": 6.7,
      "popularity": 2.043661,
      "genre": "Adventure",
      "year": 1953.0
    },
    {
      "title": "Mad Max",
      "budget": 400000,
      "revenue": 100000000,
      "vote_average": 6.6,
      "popularity": 33.142185,
      "genre": "Adventure",
      "year": 1979.0
    },
    {
      "title": "Swingers",
      "budget": 200000,
      "revenue": 4505922,
      "vote_average": 6.8,
      "popularity": 13.971674,
      "genre": "Comedy",
      "year": 1996.0
    },
    {
      "title": "A Fistful of Dollars",
      "budget": 200000,
      "revenue": 14500000,
      "vote_average": 7.6,
      "popularity": 38.771062,
      "genre": "Western",
      "year": 1964.0
    },
    {
      "title": "She Done Him Wrong",
      "budget": 200000,
      "revenue": 2200000,
      "vote_average": 5.1,
      "popularity": 0.622752,
      "genre": "Comedy",
      "year": 1933.0
    },
    {
      "title": "The Grace Card",
      "budget": 200000,
      "revenue": 2295733,
      "vote_average": 6.5,
      "popularity": 0.616283,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "Children of Heaven",
      "budget": 180000,
      "revenue": 900000,
      "vote_average": 7.8,
      "popularity": 7.072118,
      "genre": "Drama",
      "year": 1997.0
    },
    {
      "title": "Sweet Sweetback's Baadasssss Song",
      "budget": 150000,
      "revenue": 15200000,
      "vote_average": 4.6,
      "popularity": 0.132878,
      "genre": "Action",
      "year": 1971.0
    },
    {
      "title": "Tadpole",
      "budget": 150000,
      "revenue": 2891288,
      "vote_average": 5.5,
      "popularity": 8.570328,
      "genre": "Comedy",
      "year": 2002.0
    },
    {
      "title": "Once",
      "budget": 160000,
      "revenue": 20710513,
      "vote_average": 7.3,
      "popularity": 19.052179,
      "genre": "Drama",
      "year": 2007.0
    },
    {
      "title": "Roger & Me",
      "budget": 160000,
      "revenue": 6706368,
      "vote_average": 7.4,
      "popularity": 3.284903,
      "genre": "Documentary",
      "year": 1989.0
    },
    {
      "title": "Your Sister's Sister",
      "budget": 125000,
      "revenue": 3200000,
      "vote_average": 6.5,
      "popularity": 12.833247,
      "genre": "Drama",
      "year": 2011.0
    },
    {
      "title": "The Birth of a Nation",
      "budget": 8500000,
      "revenue": 15861566,
      "vote_average": 6.5,
      "popularity": 9.452808,
      "genre": "Drama",
      "year": 2016.0
    },
    {
      "title": "The Signal",
      "budget": 4000000,
      "revenue": 600896,
      "vote_average": 5.8,
      "popularity": 27.662696,
      "genre": "Thriller",
      "year": 2014.0
    },
    {
      "title": "El Mariachi",
      "budget": 220000,
      "revenue": 2040920,
      "vote_average": 6.6,
      "popularity": 14.269792,
      "genre": "Action",
      "year": 1992.0
    }
  ]
  // ^^^^^^^^^^^^^^^^ 粘贴结束 ^^^^^^^^^^^^^^^^
  ; // <--- 别忘了这个分号
const CHUNK_SIZE = 50;
function placeholderSlide() {
  return `
      <div class="swiper-slide loading">
        <div class="skeleton"></div>
      </div>
    `;
}

function titleToPicture(title) {
  const titleToPictureMap = {
    "Avatar": "posters/Avatar_2009.0.jpg",
    "Pirates of the Caribbean: At World's End": "posters/PotC/AWE.jpg",
    "Spectre": "posters/Spectre_2015.0.jpg",
    "The Dark Knight Rises": "posters/The_Dark_Knight_Rises_2012.0.jpg",
    "John Carter": "posters/John_Carter_2012.0.jpg",
    "Spider-Man 3": "posters/Spider-Man_3_2007.0.jpg",
    "Tangled": "posters/Tangled_2010.0.jpg",
    "Avengers: Age of Ultron": "posters/Avengers__Age_of_Ultron_2015.0.jpg",
    "Harry Potter and the Half-Blood Prince": "posters/Harry_Potter_and_the_Half-Blood_Prince_2009.0.jpg",
    "Batman v Superman: Dawn of Justice": "posters/Batman_v_Superman__Dawn_of_Justice_2016.0.jpg",
    "Superman Returns": "posters/Superman_Returns_2006.0.jpg",
    "Quantum of Solace": "posters/Quantum_of_Solace_2008.0.jpg",
    "Pirates of the Caribbean: Dead Man's Chest": "posters/PotC/DMC.jpg",
    "The Lone Ranger": "posters/The_Lone_Ranger_2013.0.jpg",
    "Man of Steel": "posters/Man_of_Steel_2013.0.jpg",
    "The Chronicles of Narnia: Prince Caspian": "posters/The_Chronicles_of_Narnia__Prince_Caspian_2008.0.jpg",
    "The Avengers": "posters/The_Avengers_2012.0.jpg",
    "Pirates of the Caribbean: On Stranger Tides": "posters/Pirates_of_the_Caribbean__On_Stranger_Tides_2011.0.jpg",
    "Men in Black 3": "posters/Men_in_Black_3_2012.0.jpg",
    "The Hobbit: The Battle of the Five Armies": "posters/The_Hobbit__The_Battle_of_the_Five_Armies_2014.0.jpg",
    "The Amazing Spider-Man": "posters/The_Amazing_Spider-Man_2012.0.jpg",
    "Robin Hood": "posters/Robin_Hood_2010.0.jpg",
    "The Hobbit: The Desolation of Smaug": "posters/The_Hobbit__The_Desolation_of_Smaug_2013.0.jpg",
    "The Golden Compass": "posters/The_Golden_Compass_2007.0.jpg",
    "King Kong": "posters/King_Kong_2005.0.jpg",
    "Titanic": "posters/Titanic_1997.0.jpg",
    "Captain America: Civil War": "posters/Captain_America__Civil_War_2016.0.jpg",
    "Battleship": "posters/Battleship_2012.0.jpg",
    "Jurassic World": "posters/Jurassic_World_2015.0.jpg",
    "Skyfall": "posters/Skyfall_2012.0.jpg",
    "Spider-Man 2": "posters/Spider-Man_2_2004.0.jpg",
    "Iron Man 3": "posters/Iron_Man_3_2013.0.jpg",
    "Alice in Wonderland": "posters/Alice_in_Wonderland_2010.0.jpg",
    "X-Men: The Last Stand": "posters/X-Men__The_Last_Stand_2006.0.jpg",
    "Monsters University": "posters/Monsters_University_2013.0.jpg",
    "Transformers: Revenge of the Fallen": "posters/Transformers__Revenge_of_the_Fallen_2009.0.jpg",
    "Transformers: Age of Extinction": "posters/Transformers__Age_of_Extinction_2014.0.jpg",
    "Oz: The Great and Powerful": "posters/Oz__The_Great_and_Powerful_2013.0.jpg",
    "The Amazing Spider-Man 2": "posters/The_Amazing_Spider-Man_2_2014.0.jpg",
    "TRON: Legacy": "posters/TRON__Legacy_2010.0.jpg",
    "Cars 2": "posters/Cars_2_2011.0.jpg",
    "Green Lantern": "posters/Green_Lantern_2011.0.jpg",
    "Toy Story 3": "posters/Toy_Story_3_2010.0.jpg",
    "Terminator Salvation": "posters/Terminator_Salvation_2009.0.jpg",
    "Furious 7": "posters/Furious_7_2015.0.jpg",
    "World War Z": "posters/World_War_Z_2013.0.jpg",
    "X-Men: Days of Future Past": "posters/X-Men__Days_of_Future_Past_2014.0.jpg",
    "Star Trek Into Darkness": "posters/Star_Trek_Into_Darkness_2013.0.jpg",
    "Jack the Giant Slayer": "posters/Jack_the_Giant_Slayer_2013.0.jpg",
    "The Great Gatsby": "posters/The_Great_Gatsby_2013.0.jpg",
    "Prince of Persia: The Sands of Time": "posters/Prince_of_Persia__The_Sands_of_Time_2010.0.jpg",
    "Pacific Rim": "posters/Pacific_Rim_2013.0.jpg",
    "Transformers: Dark of the Moon": "posters/Transformers__Dark_of_the_Moon_2011.0.jpg",
    "Indiana Jones and the Kingdom of the Crystal Skull": "posters/Indiana_Jones_and_the_Kingdom_of_the_Crystal_Skull_2008.0.jpg",
    "The Good Dinosaur": "posters/The_Good_Dinosaur_2015.0.jpg",
    "Brave": "posters/Brave_2012.0.jpg",
    "Star Trek Beyond": "posters/Star_Trek_Beyond_2016.0.jpg",
    "WALL·E": "posters/WALL·E_2008.0.jpg",
    "Rush Hour 3": "posters/Rush_Hour_3_2007.0.jpg",
    "2012": "posters/2012_2009.0.jpg",
    "A Christmas Carol": "posters/A_Christmas_Carol_2009.0.jpg",
    "Jupiter Ascending": "posters/Jupiter_Ascending_2015.0.jpg",
    "The Legend of Tarzan": "posters/The_Legend_of_Tarzan_2016.0.jpg",
    "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe": "posters/The_Chronicles_of_Narnia__The_Lion,_the_Witch_and_the_Wardrobe_2005.0.jpg",
    "X-Men: Apocalypse": "posters/X-Men__Apocalypse_2016.0.jpg",
    "The Dark Knight": "posters/The_Dark_Knight_2008.0.jpg",
    "Up": "posters/Up_2009.0.jpg",
    "Monsters vs Aliens": "posters/Monsters_vs_Aliens_2009.0.jpg",
    "Iron Man": "posters/Iron_Man_2008.0.jpg",
    "Hugo": "posters/Hugo_2011.0.jpg",
    "Wild Wild West": "posters/Wild_Wild_West_1999.0.jpg",
    "The Mummy: Tomb of the Dragon Emperor": "posters/The_Mummy__Tomb_of_the_Dragon_Emperor_2008.0.jpg",
    "Suicide Squad": "posters/Suicide_Squad_2016.0.jpg",
    "Evan Almighty": "posters/Evan_Almighty_2007.0.jpg",
    "Edge of Tomorrow": "posters/Edge_of_Tomorrow_2014.0.jpg",
    "Waterworld": "posters/Waterworld_1995.0.jpg",
    "G.I. Joe: The Rise of Cobra": "posters/G.I._Joe__The_Rise_of_Cobra_2009.0.jpg",
    "Inside Out": "posters/Inside_Out_2015.0.jpg",
    "The Jungle Book": "posters/The_Jungle_Book_2016.0.jpg",
    "Iron Man 2": "posters/Iron_Man_2_2010.0.jpg",
    "Snow White and the Huntsman": "posters/Snow_White_and_the_Huntsman_2012.0.jpg",
    "Maleficent": "posters/Maleficent_2014.0.jpg",
    "Dawn of the Planet of the Apes": "posters/Dawn_of_the_Planet_of_the_Apes_2014.0.jpg",
    "47 Ronin": "posters/47_Ronin_2013.0.jpg",
    "Captain America: The Winter Soldier": "posters/Captain_America__The_Winter_Soldier_2014.0.jpg",
    "Shrek Forever After": "posters/Shrek_Forever_After_2010.0.jpg",
    "Tomorrowland": "posters/Tomorrowland_2015.0.jpg",
    "Big Hero 6": "posters/Big_Hero_6_2014.0.jpg",
    "Wreck-It Ralph": "posters/Wreck-It_Ralph_2012.0.jpg",
    "The Polar Express": "posters/The_Polar_Express_2004.0.jpg",
    "Independence Day: Resurgence": "posters/Independence_Day__Resurgence_2016.0.jpg",
    "How to Train Your Dragon": "posters/How_to_Train_Your_Dragon_2010.0.jpg",
    "Terminator 3: Rise of the Machines": "posters/Terminator_3__Rise_of_the_Machines_2003.0.jpg",
    "Guardians of the Galaxy": "posters/Guardians_of_the_Galaxy_2014.0.jpg",
    "Interstellar": "posters/Interstellar_2014.0.jpg",
    "Inception": "posters/Inception_2010.0.jpg",
    "Shin Godzilla": "posters/Shin_Godzilla_2016.0.jpg",
    "The Hobbit: An Unexpected Journey": "posters/The_Hobbit__An_Unexpected_Journey_2012.0.jpg",
    "The Fast and the Furious": "posters/The_Fast_and_the_Furious_2001.0.jpg",
    "The Curious Case of Benjamin Button": "posters/The_Curious_Case_of_Benjamin_Button_2008.0.jpg",
    "X-Men: First Class": "posters/X-Men__First_Class_2011.0.jpg",
    "The Hunger Games: Mockingjay - Part 2": "posters/The_Hunger_Games__Mockingjay_-_Part_2_2015.0.jpg",
    "The Sorcerer's Apprentice": "posters/The_Sorcerers_Apprentice_2010.0.jpg",
    "Poseidon": "posters/Poseidon_2006.0.jpg",
    "Alice Through the Looking Glass": "posters/Alice_Through_the_Looking_Glass_2016.0.jpg",
    "Shrek the Third": "posters/Shrek_the_Third_2007.0.jpg",
    "Warcraft": "posters/Warcraft_2016.0.jpg",
    "Terminator Genisys": "posters/Terminator_Genisys_2015.0.jpg",
    "The Chronicles of Narnia: The Voyage of the Dawn Treader": "posters/The_Chronicles_of_Narnia__The_Voyage_of_the_Dawn_Treader_2010.0.jpg",
    "Pearl Harbor": "posters/Pearl_Harbor_2001.0.jpg",
    "Transformers": "posters/Transformers_2007.0.jpg",
    "Alexander": "posters/Alexander_2004.0.jpg",
    "Harry Potter and the Order of the Phoenix": "posters/Harry_Potter_and_the_Order_of_the_Phoenix_2007.0.jpg",
    "Harry Potter and the Goblet of Fire": "posters/Harry_Potter_and_the_Goblet_of_Fire_2005.0.jpg",
    "Hancock": "posters/Hancock_2008.0.jpg",
    "I Am Legend": "posters/I_Am_Legend_2007.0.jpg",
    "Charlie and the Chocolate Factory": "posters/Charlie_and_the_Chocolate_Factory_2005.0.jpg",
    "Ratatouille": "posters/Ratatouille_2007.0.jpg",
    "Batman Begins": "posters/Batman_Begins_2005.0.jpg",
    "Madagascar: Escape 2 Africa": "posters/Madagascar__Escape_2_Africa_2008.0.jpg",
    "Night at the Museum: Battle of the Smithsonian": "posters/Night_at_the_Museum__Battle_of_the_Smithsonian_2009.0.jpg",
    "X-Men Origins: Wolverine": "posters/X-Men_Origins__Wolverine_2009.0.jpg",
    "The Matrix Revolutions": "posters/The_Matrix_Revolutions_2003.0.jpg",
    "Frozen": "posters/Frozen_2013.0.jpg",
    "The Matrix Reloaded": "posters/The_Matrix_Reloaded_2003.0.jpg",
    "Thor: The Dark World": "posters/Thor__The_Dark_World_2013.0.jpg",
    "Mad Max: Fury Road": "posters/Mad_Max__Fury_Road_2015.0.jpg",
    "Angels & Demons": "posters/Angels_&_Demons_2009.0.jpg",
    "Thor": "posters/Thor_2011.0.jpg",
    "Bolt": "posters/Bolt_2008.0.jpg",
    "G-Force": "posters/G-Force_2009.0.jpg",
    "Wrath of the Titans": "posters/Wrath_of_the_Titans_2012.0.jpg",
    "Dark Shadows": "posters/Dark_Shadows_2012.0.jpg",
    "Mission: Impossible - Rogue Nation": "posters/Mission__Impossible_-_Rogue_Nation_2015.0.jpg",
    "Bee Movie": "posters/Bee_Movie_2007.0.jpg",
    "Kung Fu Panda 2": "posters/Kung_Fu_Panda_2_2011.0.jpg",
    "The Last Airbender": "posters/The_Last_Airbender_2010.0.jpg",
    "Mission: Impossible III": "posters/Mission__Impossible_III_2006.0.jpg",
    "White House Down": "posters/White_House_Down_2013.0.jpg",
    "Mars Needs Moms": "posters/Mars_Needs_Moms_2011.0.jpg",
    "Flushed Away": "posters/Flushed_Away_2006.0.jpg",
    "Pan": "posters/Pan_2015.0.jpg",
    "Mr. Peabody & Sherman": "posters/Mr._Peabody_&_Sherman_2014.0.jpg",
    "Troy": "posters/Troy_2004.0.jpg",
    "Madagascar 3: Europe's Most Wanted": "posters/Madagascar_3__Europes_Most_Wanted_2012.0.jpg",
    "Die Another Day": "posters/Die_Another_Day_2002.0.jpg",
    "Ghostbusters": "posters/Ghostbusters_2016.0.jpg",
    "Armageddon": "posters/Armageddon_1998.0.jpg",
    "Men in Black II": "posters/Men_in_Black_II_2002.0.jpg",
    "Beowulf": "posters/Beowulf_2007.0.jpg",
    "Kung Fu Panda 3": "posters/Kung_Fu_Panda_3_2016.0.jpg",
    "Mission: Impossible - Ghost Protocol": "posters/Mission__Impossible_-_Ghost_Protocol_2011.0.jpg",
    "Rise of the Guardians": "posters/Rise_of_the_Guardians_2012.0.jpg",
    "Fun with Dick and Jane": "posters/Fun_with_Dick_and_Jane_2005.0.jpg",
    "The Last Samurai": "posters/The_Last_Samurai_2003.0.jpg",
    "Exodus: Gods and Kings": "posters/Exodus__Gods_and_Kings_2014.0.jpg",
    "Star Trek": "posters/Star_Trek_2009.0.jpg",
    "Spider-Man": "posters/Spider-Man_2002.0.jpg",
    "How to Train Your Dragon 2": "posters/How_to_Train_Your_Dragon_2_2014.0.jpg",
    "Gods of Egypt": "posters/Gods_of_Egypt_2016.0.jpg",
    "Stealth": "posters/Stealth_2005.0.jpg",
    "Watchmen": "posters/Watchmen_2009.0.jpg",
    "Lethal Weapon 4": "posters/Lethal_Weapon_4_1998.0.jpg",
    "Hulk": "posters/Hulk_2003.0.jpg",
    "G.I. Joe: Retaliation": "posters/G.I._Joe__Retaliation_2013.0.jpg",
    "Sahara": "posters/Sahara_2005.0.jpg",
    "Final Fantasy: The Spirits Within": "posters/Final_Fantasy__The_Spirits_Within_2001.0.jpg",
    "Captain America: The First Avenger": "posters/Captain_America__The_First_Avenger_2011.0.jpg",
    "The World Is Not Enough": "posters/The_World_Is_Not_Enough_1999.0.jpg",
    "Master and Commander: The Far Side of the World": "posters/Master_and_Commander__The_Far_Side_of_the_World_2003.0.jpg",
    "The Twilight Saga: Breaking Dawn - Part 2": "posters/The_Twilight_Saga__Breaking_Dawn_-_Part_2_2012.0.jpg",
    "Happy Feet Two": "posters/Happy_Feet_Two_2011.0.jpg",
    "The Incredible Hulk": "posters/The_Incredible_Hulk_2008.0.jpg",
    "The BFG": "posters/The_BFG_2016.0.jpg",
    "The Revenant": "posters/The_Revenant_2015.0.jpg",
    "Turbo": "posters/Turbo_2013.0.jpg",
    "Rango": "posters/Rango_2011.0.jpg",
    "Penguins of Madagascar": "posters/Penguins_of_Madagascar_2014.0.jpg",
    "The Bourne Ultimatum": "posters/The_Bourne_Ultimatum_2007.0.jpg",
    "Kung Fu Panda": "posters/Kung_Fu_Panda_2008.0.jpg",
    "Ant-Man": "posters/Ant-Man_2015.0.jpg",
    "The Hunger Games: Catching Fire": "posters/The_Hunger_Games__Catching_Fire_2013.0.jpg",
    "Home": "posters/Home_2015.0.jpg",
    "War of the Worlds": "posters/War_of_the_Worlds_2005.0.jpg",
    "Bad Boys II": "posters/Bad_Boys_II_2003.0.jpg",
    "Puss in Boots": "posters/Puss_in_Boots_2011.0.jpg",
    "Salt": "posters/Salt_2010.0.jpg",
    "Noah": "posters/Noah_2014.0.jpg",
    "The Adventures of Tintin": "posters/The_Adventures_of_Tintin_2011.0.jpg",
    "Harry Potter and the Prisoner of Azkaban": "posters/Harry_Potter_and_the_Prisoner_of_Azkaban_2004.0.jpg",
    "Australia": "posters/Australia_2008.0.jpg",
    "After Earth": "posters/After_Earth_2013.0.jpg",
    "Dinosaur": "posters/Dinosaur_2000.0.jpg",
    "Night at the Museum: Secret of the Tomb": "posters/Night_at_the_Museum__Secret_of_the_Tomb_2014.0.jpg",
    "Megamind": "posters/Megamind_2010.0.jpg",
    "Harry Potter and the Philosopher's Stone": "posters/Harry_Potter_and_the_Philosophers_Stone_2001.0.jpg",
    "R.I.P.D.": "posters/R.I.P.D._2013.0.jpg",
    "Pirates of the Caribbean: The Curse of the Black Pearl": "posters/Pirates_of_the_Caribbean__The_Curse_of_the_Black_Pearl_2003.0.jpg",
    "The Hunger Games: Mockingjay - Part 1": "posters/The_Hunger_Games__Mockingjay_-_Part_1_2014.0.jpg",
    "The Da Vinci Code": "posters/The_Da_Vinci_Code_2006.0.jpg",
    "Rio 2": "posters/Rio_2_2014.0.jpg",
    "X2": "posters/X2_2003.0.jpg",
    "Fast Five": "posters/Fast_Five_2011.0.jpg",
    "Sherlock Holmes: A Game of Shadows": "posters/Sherlock_Holmes__A_Game_of_Shadows_2011.0.jpg",
    "Clash of the Titans": "posters/Clash_of_the_Titans_2010.0.jpg",
    "Total Recall": "posters/Total_Recall_1990.0.jpg",
    "The 13th Warrior": "posters/The_13th_Warrior_1999.0.jpg",
    "The Bourne Legacy": "posters/The_Bourne_Legacy_2012.0.jpg",
    "Batman & Robin": "posters/Batman_&_Robin_1997.0.jpg",
    "How the Grinch Stole Christmas": "posters/How_the_Grinch_Stole_Christmas_2000.0.jpg",
    "The Day After Tomorrow": "posters/The_Day_After_Tomorrow_2004.0.jpg",
    "Mission: Impossible II": "posters/Mission__Impossible_II_2000.0.jpg",
    "The Perfect Storm": "posters/The_Perfect_Storm_2000.0.jpg",
    "Fantastic 4: Rise of the Silver Surfer": "posters/Fantastic_4__Rise_of_the_Silver_Surfer_2007.0.jpg",
    "Life of Pi": "posters/Life_of_Pi_2012.0.jpg",
    "Ghost Rider": "posters/Ghost_Rider_2007.0.jpg",
    "Jason Bourne": "posters/Jason_Bourne_2016.0.jpg",
    "Charlie's Angels: Full Throttle": "posters/Charlies_Angels__Full_Throttle_2003.0.jpg",
    "Prometheus": "posters/Prometheus_2012.0.jpg",
    "Stuart Little 2": "posters/Stuart_Little_2_2002.0.jpg",
    "Elysium": "posters/Elysium_2013.0.jpg",
    "The Chronicles of Riddick": "posters/The_Chronicles_of_Riddick_2004.0.jpg",
    "RoboCop": "posters/RoboCop_2014.0.jpg",
    "Speed Racer": "posters/Speed_Racer_2008.0.jpg",
    "How Do You Know": "posters/How_Do_You_Know_2010.0.jpg",
    "Knight and Day": "posters/Knight_and_Day_2010.0.jpg",
    "Oblivion": "posters/Oblivion_2013.0.jpg",
    "Star Wars: Episode III - Revenge of the Sith": "posters/Star_Wars__Episode_III_-_Revenge_of_the_Sith_2005.0.jpg",
    "Star Wars: Episode II - Attack of the Clones": "posters/Star_Wars__Episode_II_-_Attack_of_the_Clones_2002.0.jpg",
    "Monsters, Inc.": "posters/Monsters,_Inc._2001.0.jpg",
    "The Wolverine": "posters/The_Wolverine_2013.0.jpg",
    "Star Wars: Episode I - The Phantom Menace": "posters/Star_Wars__Episode_I_-_The_Phantom_Menace_1999.0.jpg",
    "The Croods": "posters/The_Croods_2013.0.jpg",
    "Asterix at the Olympic Games": "posters/Asterix_at_the_Olympic_Games_2008.0.jpg",
    "Windtalkers": "posters/Windtalkers_2002.0.jpg",
    "The Huntsman: Winter's War": "posters/The_Huntsman__Winters_War_2016.0.jpg",
    "Teenage Mutant Ninja Turtles": "posters/Teenage_Mutant_Ninja_Turtles_2014.0.jpg",
    "Gravity": "posters/Gravity_2013.0.jpg",
    "Dante's Peak": "posters/Dantes_Peak_1997.0.jpg",
    "Teenage Mutant Ninja Turtles: Out of the Shadows": "posters/Teenage_Mutant_Ninja_Turtles__Out_of_the_Shadows_2016.0.jpg",
    "Fantastic Four": "posters/Fantastic_Four_2015.0.jpg",
    "Night at the Museum": "posters/Night_at_the_Museum_2006.0.jpg",
    "San Andreas": "posters/San_Andreas_2015.0.jpg",
    "Tomorrow Never Dies": "posters/Tomorrow_Never_Dies_1997.0.jpg",
    "The Patriot": "posters/The_Patriot_2000.0.jpg",
    "Ocean's Twelve": "posters/Oceans_Twelve_2004.0.jpg",
    "Mr. & Mrs. Smith": "posters/Mr._&_Mrs._Smith_2005.0.jpg",
    "Insurgent": "posters/Insurgent_2015.0.jpg",
    "The Aviator": "posters/The_Aviator_2004.0.jpg",
    "Gulliver's Travels": "posters/Gullivers_Travels_2010.0.jpg",
    "The Green Hornet": "posters/The_Green_Hornet_2011.0.jpg",
    "300: Rise of an Empire": "posters/300__Rise_of_an_Empire_2014.0.jpg",
    "The Smurfs": "posters/The_Smurfs_2011.0.jpg",
    "Home on the Range": "posters/Home_on_the_Range_2004.0.jpg",
    "Allegiant": "posters/Allegiant_2016.0.jpg",
    "Real Steel": "posters/Real_Steel_2011.0.jpg",
    "The Smurfs 2": "posters/The_Smurfs_2_2013.0.jpg",
    "Speed 2: Cruise Control": "posters/Speed_2__Cruise_Control_1997.0.jpg",
    "Ender's Game": "posters/Enders_Game_2013.0.jpg",
    "Live Free or Die Hard": "posters/Live_Free_or_Die_Hard_2007.0.jpg",
    "The Lord of the Rings: The Fellowship of the Ring": "posters/The_Lord_of_the_Rings__The_Fellowship_of_the_Ring_2001.0.jpg",
    "Around the World in 80 Days": "posters/Around_the_World_in_80_Days_2004.0.jpg",
    "Ali": "posters/Ali_2001.0.jpg",
    "I, Robot": "posters/I,_Robot_2004.0.jpg",
    "Kingdom of Heaven": "posters/Kingdom_of_Heaven_2005.0.jpg",
    "Stuart Little": "posters/Stuart_Little_1999.0.jpg",
    "The Princess and the Frog": "posters/The_Princess_and_the_Frog_2009.0.jpg",
    "The Martian": "posters/The_Martian_2015.0.jpg",
    "The Island": "posters/The_Island_2005.0.jpg",
    "Town & Country": "posters/Town_&_Country_2001.0.jpg",
    "Gone in Sixty Seconds": "posters/Gone_in_Sixty_Seconds_2000.0.jpg",
    "Gladiator": "posters/Gladiator_2000.0.jpg",
    "Minority Report": "posters/Minority_Report_2002.0.jpg",
    "Harry Potter and the Chamber of Secrets": "posters/Harry_Potter_and_the_Chamber_of_Secrets_2002.0.jpg",
    "Casino Royale": "posters/Casino_Royale_2006.0.jpg",
    "Planet of the Apes": "posters/Planet_of_the_Apes_2001.0.jpg",
    "Terminator 2: Judgment Day": "posters/Terminator_2__Judgment_Day_1991.0.jpg",
    "Public Enemies": "posters/Public_Enemies_2009.0.jpg",
    "American Gangster": "posters/American_Gangster_2007.0.jpg",
    "True Lies": "posters/True_Lies_1994.0.jpg",
    "The Taking of Pelham 1 2 3": "posters/The_Taking_of_Pelham_1_2_3_2009.0.jpg",
    "Little Fockers": "posters/Little_Fockers_2010.0.jpg",
    "The Other Guys": "posters/The_Other_Guys_2010.0.jpg",
    "Eraser": "posters/Eraser_1996.0.jpg",
    "Django Unchained": "posters/Django_Unchained_2012.0.jpg",
    "The Hunchback of Notre Dame": "posters/The_Hunchback_of_Notre_Dame_1996.0.jpg",
    "The Emperor's New Groove": "posters/The_Emperors_New_Groove_2000.0.jpg",
    "The Expendables 2": "posters/The_Expendables_2_2012.0.jpg",
    "National Treasure": "posters/National_Treasure_2004.0.jpg",
    "Eragon": "posters/Eragon_2006.0.jpg",
    "Where the Wild Things Are": "posters/Where_the_Wild_Things_Are_2009.0.jpg",
    "Epic": "posters/Epic_2013.0.jpg",
    "The Tourist": "posters/The_Tourist_2010.0.jpg",
    "End of Days": "posters/End_of_Days_1999.0.jpg",
    "Blood Diamond": "posters/Blood_Diamond_2006.0.jpg",
    "The Wolf of Wall Street": "posters/The_Wolf_of_Wall_Street_2013.0.jpg",
    "Batman Forever": "posters/Batman_Forever_1995.0.jpg",
    "Starship Troopers": "posters/Starship_Troopers_1997.0.jpg",
    "Cloud Atlas": "posters/Cloud_Atlas_2012.0.jpg",
    "Legend of the Guardians: The Owls of Ga'Hoole": "posters/Legend_of_the_Guardians__The_Owls_of_GaHoole_2010.0.jpg",
    "Catwoman": "posters/Catwoman_2004.0.jpg",
    "Hercules": "posters/Hercules_2014.0.jpg",
    "Treasure Planet": "posters/Treasure_Planet_2002.0.jpg",
    "Land of the Lost": "posters/Land_of_the_Lost_2009.0.jpg",
    "The Expendables 3": "posters/The_Expendables_3_2014.0.jpg",
    "Point Break": "posters/Point_Break_2015.0.jpg",
    "In the Heart of the Sea": "posters/In_the_Heart_of_the_Sea_2015.0.jpg",
    "The Adventures of Pluto Nash": "posters/The_Adventures_of_Pluto_Nash_2002.0.jpg",
    "Green Zone": "posters/Green_Zone_2010.0.jpg",
    "The Peanuts Movie": "posters/The_Peanuts_Movie_2015.0.jpg",
    "The Spanish Prisoner": "posters/The_Spanish_Prisoner_1997.0.jpg",
    "The Mummy Returns": "posters/The_Mummy_Returns_2001.0.jpg",
    "Gangs of New York": "posters/Gangs_of_New_York_2002.0.jpg",
    "The Flowers of War": "posters/The_Flowers_of_War_2011.0.jpg",
    "Surf's Up": "posters/Surfs_Up_2007.0.jpg",
    "The Stepford Wives": "posters/The_Stepford_Wives_2004.0.jpg",
    "Black Hawk Down": "posters/Black_Hawk_Down_2001.0.jpg",
    "The Fifth Element": "posters/The_Fifth_Element_1997.0.jpg",
    "Sex and the City 2": "posters/Sex_and_the_City_2_2010.0.jpg",
    "The Road to El Dorado": "posters/The_Road_to_El_Dorado_2000.0.jpg",
    "Ice Age: Continental Drift": "posters/Ice_Age__Continental_Drift_2012.0.jpg",
    "Cinderella": "posters/Cinderella_2015.0.jpg",
    "The Lovely Bones": "posters/The_Lovely_Bones_2009.0.jpg",
    "Finding Nemo": "posters/Finding_Nemo_2003.0.jpg",
    "The Lord of the Rings: The Return of the King": "posters/The_Lord_of_the_Rings__The_Return_of_the_King_2003.0.jpg",
    "The Lord of the Rings: The Two Towers": "posters/The_Lord_of_the_Rings__The_Two_Towers_2002.0.jpg",
    "Seventh Son": "posters/Seventh_Son_2014.0.jpg",
    "Lara Croft: Tomb Raider": "posters/Lara_Croft__Tomb_Raider_2001.0.jpg",
    "Transcendence": "posters/Transcendence_2014.0.jpg",
    "Jurassic Park III": "posters/Jurassic_Park_III_2001.0.jpg",
    "Rise of the Planet of the Apes": "posters/Rise_of_the_Planet_of_the_Apes_2011.0.jpg",
    "The Spiderwick Chronicles": "posters/The_Spiderwick_Chronicles_2008.0.jpg",
    "A Good Day to Die Hard": "posters/A_Good_Day_to_Die_Hard_2013.0.jpg",
    "The Alamo": "posters/The_Alamo_2004.0.jpg",
    "The Incredibles": "posters/The_Incredibles_2004.0.jpg",
    "Cutthroat Island": "posters/Cutthroat_Island_1995.0.jpg",
    "Percy Jackson & the Olympians: The Lightning Thief": "posters/Percy_Jackson_&_the_Olympians__The_Lightning_Thief_2010.0.jpg",
    "Men in Black": "posters/Men_in_Black_1997.0.jpg",
    "Toy Story 2": "posters/Toy_Story_2_1999.0.jpg",
    "Unstoppable": "posters/Unstoppable_2010.0.jpg",
    "Rush Hour 2": "posters/Rush_Hour_2_2001.0.jpg",
    "What Lies Beneath": "posters/What_Lies_Beneath_2000.0.jpg",
    "Cloudy with a Chance of Meatballs": "posters/Cloudy_with_a_Chance_of_Meatballs_2009.0.jpg",
    "Ice Age: Dawn of the Dinosaurs": "posters/Ice_Age__Dawn_of_the_Dinosaurs_2009.0.jpg",
    "The Secret Life of Walter Mitty": "posters/The_Secret_Life_of_Walter_Mitty_2013.0.jpg",
    "Charlie's Angels": "posters/Charlies_Angels_2000.0.jpg",
    "The Departed": "posters/The_Departed_2006.0.jpg",
    "Mulan": "posters/Mulan_1998.0.jpg",
    "Tropic Thunder": "posters/Tropic_Thunder_2008.0.jpg",
    "The Girl with the Dragon Tattoo": "posters/The_Girl_with_the_Dragon_Tattoo_2011.0.jpg",
    "Die Hard: With a Vengeance": "posters/Die_Hard__With_a_Vengeance_1995.0.jpg",
    "Sherlock Holmes": "posters/Sherlock_Holmes_2009.0.jpg",
    "Ben-Hur": "posters/Ben-Hur_2016.0.jpg",
    "Atlantis: The Lost Empire": "posters/Atlantis__The_Lost_Empire_2001.0.jpg",
    "Valkyrie": "posters/Valkyrie_2008.0.jpg",
    "You Don't Mess with the Zohan": "posters/You_Dont_Mess_with_the_Zohan_2008.0.jpg",
    "Pixels": "posters/Pixels_2015.0.jpg",
    "A.I. Artificial Intelligence": "posters/A.I._Artificial_Intelligence_2001.0.jpg",
    "The Haunted Mansion": "posters/The_Haunted_Mansion_2003.0.jpg",
    "Contact": "posters/Contact_1997.0.jpg",
    "Hollow Man": "posters/Hollow_Man_2000.0.jpg",
    "The Interpreter": "posters/The_Interpreter_2005.0.jpg",
    "Percy Jackson: Sea of Monsters": "posters/Percy_Jackson__Sea_of_Monsters_2013.0.jpg",
    "Lara Croft Tomb Raider: The Cradle of Life": "posters/Lara_Croft_Tomb_Raider__The_Cradle_of_Life_2003.0.jpg",
    "Now You See Me 2": "posters/Now_You_See_Me_2_2016.0.jpg",
    "The Saint": "posters/The_Saint_1997.0.jpg",
    "Spy Game": "posters/Spy_Game_2001.0.jpg",
    "Mission to Mars": "posters/Mission_to_Mars_2000.0.jpg",
    "Rio": "posters/Rio_2011.0.jpg",
    "Bicentennial Man": "posters/Bicentennial_Man_1999.0.jpg",
    "The Devil's Own": "posters/The_Devils_Own_1997.0.jpg",
    "K-19: The Widowmaker": "posters/K-19__The_Widowmaker_2002.0.jpg",
    "Conan the Barbarian": "posters/Conan_the_Barbarian_1982.0.jpg",
    "Cinderella Man": "posters/Cinderella_Man_2005.0.jpg",
    "The Nutcracker: The Untold Story": "posters/The_Nutcracker__The_Untold_Story_2010.0.jpg",
    "Seabiscuit": "posters/Seabiscuit_2003.0.jpg",
    "Twister": "posters/Twister_1996.0.jpg",
    "Cast Away": "posters/Cast_Away_2000.0.jpg",
    "Happy Feet": "posters/Happy_Feet_2006.0.jpg",
    "The Bourne Supremacy": "posters/The_Bourne_Supremacy_2004.0.jpg",
    "Air Force One": "posters/Air_Force_One_1997.0.jpg",
    "Ocean's Eleven": "posters/Oceans_Eleven_2001.0.jpg",
    "The Three Musketeers": "posters/The_Three_Musketeers_2011.0.jpg",
    "Hotel Transylvania": "posters/Hotel_Transylvania_2012.0.jpg",
    "Enchanted": "posters/Enchanted_2007.0.jpg",
    "Safe House": "posters/Safe_House_2012.0.jpg",
    "102 Dalmatians": "posters/102_Dalmatians_2000.0.jpg",
    "Tower Heist": "posters/Tower_Heist_2011.0.jpg",
    "The Holiday": "posters/The_Holiday_2006.0.jpg",
    "Enemy of the State": "posters/Enemy_of_the_State_1998.0.jpg",
    "It's Complicated": "posters/Its_Complicated_2009.0.jpg",
    "Ocean's Thirteen": "posters/Oceans_Thirteen_2007.0.jpg",
    "Open Season": "posters/Open_Season_2006.0.jpg",
    "Divergent": "posters/Divergent_2014.0.jpg",
    "Enemy at the Gates": "posters/Enemy_at_the_Gates_2001.0.jpg",
    "The Rundown": "posters/The_Rundown_2003.0.jpg",
    "Last Action Hero": "posters/Last_Action_Hero_1993.0.jpg",
    "Memoirs of a Geisha": "posters/Memoirs_of_a_Geisha_2005.0.jpg",
    "The Fast and the Furious: Tokyo Drift": "posters/The_Fast_and_the_Furious__Tokyo_Drift_2006.0.jpg",
    "Meet Joe Black": "posters/Meet_Joe_Black_1998.0.jpg",
    "Collateral Damage": "posters/Collateral_Damage_2002.0.jpg",
    "Mirror Mirror": "posters/Mirror_Mirror_2012.0.jpg",
    "Scott Pilgrim vs. the World": "posters/Scott_Pilgrim_vs._the_World_2010.0.jpg",
    "The Core": "posters/The_Core_2003.0.jpg",
    "Nutty Professor II: The Klumps": "posters/Nutty_Professor_II__The_Klumps_2000.0.jpg",
    "Scooby-Doo": "posters/Scooby-Doo_2002.0.jpg",
    "Dredd": "posters/Dredd_2012.0.jpg",
    "Click": "posters/Click_2006.0.jpg",
    "Creepshow": "posters/Creepshow_1982.0.jpg",
    "Cats & Dogs 2 : The Revenge of Kitty Galore": "posters/Cats_&_Dogs_2___The_Revenge_of_Kitty_Galore_2010.0.jpg",
    "Jumper": "posters/Jumper_2008.0.jpg",
    "Hellboy II: The Golden Army": "posters/Hellboy_II__The_Golden_Army_2008.0.jpg",
    "Zodiac": "posters/Zodiac_2007.0.jpg",
    "The 6th Day": "posters/The_6th_Day_2000.0.jpg",
    "Bruce Almighty": "posters/Bruce_Almighty_2003.0.jpg",
    "The Expendables": "posters/The_Expendables_2010.0.jpg",
    "Mission: Impossible": "posters/Mission__Impossible_1996.0.jpg",
    "The Hunger Games": "posters/The_Hunger_Games_2012.0.jpg",
    "The Hangover Part II": "posters/The_Hangover_Part_II_2011.0.jpg",
    "Batman Returns": "posters/Batman_Returns_1992.0.jpg",
    "Over the Hedge": "posters/Over_the_Hedge_2006.0.jpg",
    "Lilo & Stitch": "posters/Lilo_&_Stitch_2002.0.jpg",
    "Charlotte's Web": "posters/Charlottes_Web_2006.0.jpg",
    "Deep Impact": "posters/Deep_Impact_1998.0.jpg",
    "The Longest Yard": "posters/The_Longest_Yard_2005.0.jpg",
    "Alvin and the Chipmunks: Chipwrecked": "posters/Alvin_and_the_Chipmunks__Chipwrecked_2011.0.jpg",
    "Grown Ups 2": "posters/Grown_Ups_2_2013.0.jpg",
    "Get Smart": "posters/Get_Smart_2008.0.jpg",
    "Something's Gotta Give": "posters/Somethings_Gotta_Give_2003.0.jpg",
    "Shutter Island": "posters/Shutter_Island_2010.0.jpg",
    "Four Christmases": "posters/Four_Christmases_2008.0.jpg",
    "Robots": "posters/Robots_2005.0.jpg",
    "Face/Off": "posters/Face_Off_1997.0.jpg",
    "Bedtime Stories": "posters/Bedtime_Stories_2008.0.jpg",
    "Road to Perdition": "posters/Road_to_Perdition_2002.0.jpg",
    "Just Go with It": "posters/Just_Go_with_It_2011.0.jpg",
    "Con Air": "posters/Con_Air_1997.0.jpg",
    "Eagle Eye": "posters/Eagle_Eye_2008.0.jpg",
    "Cold Mountain": "posters/Cold_Mountain_2003.0.jpg",
    "The Book of Eli": "posters/The_Book_of_Eli_2010.0.jpg",
    "Flubber": "posters/Flubber_1997.0.jpg",
    "The Haunting": "posters/The_Haunting_1999.0.jpg",
    "Space Jam": "posters/Space_Jam_1996.0.jpg",
    "The Day the Earth Stood Still": "posters/The_Day_the_Earth_Stood_Still_2008.0.jpg",
    "Conspiracy Theory": "posters/Conspiracy_Theory_1997.0.jpg",
    "Fury": "posters/Fury_2014.0.jpg",
    "Six Days Seven Nights": "posters/Six_Days_Seven_Nights_1998.0.jpg",
    "Yogi Bear": "posters/Yogi_Bear_2010.0.jpg",
    "Spirit: Stallion of the Cimarron": "posters/Spirit__Stallion_of_the_Cimarron_2002.0.jpg",
    "Zookeeper": "posters/Zookeeper_2011.0.jpg",
    "Lost in Space": "posters/Lost_in_Space_1998.0.jpg",
    "The Manchurian Candidate": "posters/The_Manchurian_Candidate_2004.0.jpg",
    "Hotel Transylvania 2": "posters/Hotel_Transylvania_2_2015.0.jpg",
    "Fantasia 2000": "posters/Fantasia_2000_1999.0.jpg",
    "The Time Machine": "posters/The_Time_Machine_2002.0.jpg",
    "Swordfish": "posters/Swordfish_2001.0.jpg",
    "The Legend of Zorro": "posters/The_Legend_of_Zorro_2005.0.jpg",
    "What Dreams May Come": "posters/What_Dreams_May_Come_1998.0.jpg",
    "The Brothers Grimm": "posters/The_Brothers_Grimm_2005.0.jpg",
    "Mars Attacks!": "posters/Mars_Attacks!_1996.0.jpg",
    "Surrogates": "posters/Surrogates_2009.0.jpg",
    "Thirteen Days": "posters/Thirteen_Days_2000.0.jpg",
    "Daylight": "posters/Daylight_1996.0.jpg",
    "Walking With Dinosaurs": "posters/Walking_With_Dinosaurs_2013.0.jpg",
    "Battlefield Earth": "posters/Battlefield_Earth_2000.0.jpg",
    "Looney Tunes: Back in Action": "posters/Looney_Tunes__Back_in_Action_2003.0.jpg",
    "Nine": "posters/Nine_2009.0.jpg",
    "Timeline": "posters/Timeline_2003.0.jpg",
    "The Postman": "posters/The_Postman_1997.0.jpg",
    "Babe: Pig in the City": "posters/Babe__Pig_in_the_City_1998.0.jpg",
    "The Last Witch Hunter": "posters/The_Last_Witch_Hunter_2015.0.jpg",
    "Red Planet": "posters/Red_Planet_2000.0.jpg",
    "Arthur and the Invisibles": "posters/Arthur_and_the_Invisibles_2006.0.jpg",
    "A Sound of Thunder": "posters/A_Sound_of_Thunder_2005.0.jpg",
    "Pompeii": "posters/Pompeii_2014.0.jpg",
    "A Beautiful Mind": "posters/A_Beautiful_Mind_2001.0.jpg",
    "The Lion King": "posters/The_Lion_King_1994.0.jpg",
    "Journey 2: The Mysterious Island": "posters/Journey_2__The_Mysterious_Island_2012.0.jpg",
    "Cloudy with a Chance of Meatballs 2": "posters/Cloudy_with_a_Chance_of_Meatballs_2_2013.0.jpg",
    "Red Dragon": "posters/Red_Dragon_2002.0.jpg",
    "Hidalgo": "posters/Hidalgo_2004.0.jpg",
    "Jack and Jill": "posters/Jack_and_Jill_2011.0.jpg",
    "2 Fast 2 Furious": "posters/2_Fast_2_Furious_2003.0.jpg",
    "The Little Prince": "posters/The_Little_Prince_2015.0.jpg",
    "The Invasion": "posters/The_Invasion_2007.0.jpg",
    "The Adventures of Rocky & Bullwinkle": "posters/The_Adventures_of_Rocky_&_Bullwinkle_2000.0.jpg",
    "The Secret Life of Pets": "posters/The_Secret_Life_of_Pets_2016.0.jpg",
    "The League of Extraordinary Gentlemen": "posters/The_League_of_Extraordinary_Gentlemen_2003.0.jpg",
    "Despicable Me 2": "posters/Despicable_Me_2_2013.0.jpg",
    "Independence Day": "posters/Independence_Day_1996.0.jpg",
    "The Lost World: Jurassic Park": "posters/The_Lost_World__Jurassic_Park_1997.0.jpg",
    "Madagascar": "posters/Madagascar_2005.0.jpg",
    "Children of Men": "posters/Children_of_Men_2006.0.jpg",
    "X-Men": "posters/X-Men_2000.0.jpg",
    "Wanted": "posters/Wanted_2008.0.jpg",
    "The Rock": "posters/The_Rock_1996.0.jpg",
    "Ice Age: The Meltdown": "posters/Ice_Age__The_Meltdown_2006.0.jpg",
    "50 First Dates": "posters/50_First_Dates_2004.0.jpg",
    "Hairspray": "posters/Hairspray_2007.0.jpg",
    "Exorcist: The Beginning": "posters/Exorcist__The_Beginning_2004.0.jpg",
    "Now You See Me": "posters/Now_You_See_Me_2013.0.jpg",
    "Grown Ups": "posters/Grown_Ups_2010.0.jpg",
    "The Terminal": "posters/The_Terminal_2004.0.jpg",
    "Hotel for Dogs": "posters/Hotel_for_Dogs_2009.0.jpg",
    "Vertical Limit": "posters/Vertical_Limit_2000.0.jpg",
    "Charlie Wilson's War": "posters/Charlie_Wilsons_War_2007.0.jpg",
    "Shark Tale": "posters/Shark_Tale_2004.0.jpg",
    "Dreamgirls": "posters/Dreamgirls_2006.0.jpg",
    "Be Cool": "posters/manual/Be Cool.jpg",
    "Munich": "posters/Munich_2005.0.jpg",
    "Tears of the Sun": "posters/Tears_of_the_Sun_2003.0.jpg",
    "Killers": "posters/Killers_2010.0.jpg",
    "The Man from U.N.C.L.E.": "posters/The_Man_from_U.N.C.L.E._2015.0.jpg",
    "Spanglish": "posters/Spanglish_2004.0.jpg",
    "Monster House": "posters/Monster_House_2006.0.jpg",
    "Bandits": "posters/Bandits_2001.0.jpg",
    "First Knight": "posters/First_Knight_1995.0.jpg",
    "Immortals": "posters/Immortals_2011.0.jpg",
    "Hostage": "posters/Hostage_2005.0.jpg",
    "Titan A.E.": "posters/Titan_A.E._2000.0.jpg",
    "Hollywood Homicide": "posters/Hollywood_Homicide_2003.0.jpg",
    "Soldier": "posters/Soldier_1998.0.jpg",
    "Monkeybone": "posters/Monkeybone_2001.0.jpg",
    "Flight of the Phoenix": "posters/Flight_of_the_Phoenix_2004.0.jpg",
    "Unbreakable": "posters/Unbreakable_2000.0.jpg",
    "Minions": "posters/Minions_2015.0.jpg",
    "Sucker Punch": "posters/Sucker_Punch_2011.0.jpg",
    "Snake Eyes": "posters/Snake_Eyes_1998.0.jpg",
    "Sphere": "posters/Sphere_1998.0.jpg",
    "The Angry Birds Movie": "posters/The_Angry_Birds_Movie_2016.0.jpg",
    "Fool's Gold": "posters/Fools_Gold_2008.0.jpg",
    "Funny People": "posters/Funny_People_2009.0.jpg",
    "The Kingdom": "posters/The_Kingdom_2007.0.jpg",
    "Talladega Nights: The Ballad of Ricky Bobby": "posters/Talladega_Nights__The_Ballad_of_Ricky_Bobby_2006.0.jpg",
    "Dr. Dolittle 2": "posters/Dr._Dolittle_2_2001.0.jpg",
    "Braveheart": "posters/Braveheart_1995.0.jpg",
    "Jarhead": "posters/Jarhead_2005.0.jpg",
    "The Simpsons Movie": "posters/The_Simpsons_Movie_2007.0.jpg",
    "The Majestic": "posters/The_Majestic_2001.0.jpg",
    "Driven": "posters/Driven_2001.0.jpg",
    "Two Brothers": "posters/Two_Brothers_2004.0.jpg",
    "The Village": "posters/The_Village_2004.0.jpg",
    "Doctor Dolittle": "posters/Doctor_Dolittle_1998.0.jpg",
    "Signs": "posters/Signs_2002.0.jpg",
    "Shrek 2": "posters/Shrek_2_2004.0.jpg",
    "Cars": "posters/Cars_2006.0.jpg",
    "Runaway Bride": "posters/Runaway_Bride_1999.0.jpg",
    "xXx": "posters/xXx_2002.0.jpg",
    "The SpongeBob Movie: Sponge Out of Water": "posters/The_SpongeBob_Movie__Sponge_Out_of_Water_2015.0.jpg",
    "Ransom": "posters/Ransom_1996.0.jpg",
    "Inglourious Basterds": "posters/Inglourious_Basterds_2009.0.jpg",
    "Hook": "posters/Hook_1991.0.jpg",
    "Die Hard 2": "posters/Die_Hard_2_1990.0.jpg",
    "S.W.A.T.": "posters/S.W.A.T._2003.0.jpg",
    "Vanilla Sky": "posters/Vanilla_Sky_2001.0.jpg",
    "Lady in the Water": "posters/Lady_in_the_Water_2006.0.jpg",
    "AVP: Alien vs. Predator": "posters/AVP__Alien_vs._Predator_2004.0.jpg",
    "Alvin and the Chipmunks: The Squeakquel": "posters/Alvin_and_the_Chipmunks__The_Squeakquel_2009.0.jpg",
    "We Were Soldiers": "posters/We_Were_Soldiers_2002.0.jpg",
    "Olympus Has Fallen": "posters/Olympus_Has_Fallen_2013.0.jpg",
    "Star Trek: Insurrection": "posters/Star_Trek__Insurrection_1998.0.jpg",
    "Battle: Los Angeles": "posters/Battle__Los_Angeles_2011.0.jpg",
    "Big Fish": "posters/Big_Fish_2003.0.jpg",
    "War Horse": "posters/War_Horse_2011.0.jpg",
    "The Monuments Men": "posters/The_Monuments_Men_2014.0.jpg",
    "The Abyss": "posters/The_Abyss_1989.0.jpg",
    "Wall Street: Money Never Sleeps": "posters/Wall_Street__Money_Never_Sleeps_2010.0.jpg",
    "Dracula Untold": "posters/Dracula_Untold_2014.0.jpg",
    "The Siege": "posters/The_Siege_1998.0.jpg",
    "Stardust": "posters/Stardust_2007.0.jpg",
    "Seven Years in Tibet": "posters/Seven_Years_in_Tibet_1997.0.jpg",
    "The Dilemma": "posters/The_Dilemma_2011.0.jpg",
    "Bad Company": "posters/Bad_Company_2002.0.jpg",
    "Doom": "posters/Doom_2005.0.jpg",
    "I Spy": "posters/I_Spy_2002.0.jpg",
    "Underworld: Awakening": "posters/Underworld__Awakening_2012.0.jpg",
    "Rock of Ages": "posters/Rock_of_Ages_2012.0.jpg",
    "Hart's War": "posters/Harts_War_2002.0.jpg",
    "Killer Elite": "posters/Killer_Elite_2011.0.jpg",
    "Ballistic: Ecks vs. Sever": "posters/Ballistic__Ecks_vs._Sever_2002.0.jpg",
    "Hard Rain": "posters/Hard_Rain_1998.0.jpg",
    "Osmosis Jones": "posters/Osmosis_Jones_2001.0.jpg",
    "Legends of Oz: Dorothy's Return": "posters/Legends_of_Oz__Dorothys_Return_2013.0.jpg",
    "Blackhat": "posters/Blackhat_2015.0.jpg",
    "Sky Captain and the World of Tomorrow": "posters/Sky_Captain_and_the_World_of_Tomorrow_2004.0.jpg",
    "Basic Instinct 2": "posters/Basic_Instinct_2_2006.0.jpg",
    "Escape Plan": "posters/Escape_Plan_2013.0.jpg",
    "The Legend of Hercules": "posters/The_Legend_of_Hercules_2014.0.jpg",
    "The Sum of All Fears": "posters/The_Sum_of_All_Fears_2002.0.jpg",
    "The Twilight Saga: Eclipse": "posters/The_Twilight_Saga__Eclipse_2010.0.jpg",
    "The Score": "posters/The_Score_2001.0.jpg",
    "Despicable Me": "posters/Despicable_Me_2010.0.jpg",
    "Money Train": "posters/Money_Train_1995.0.jpg",
    "Ted 2": "posters/Ted_2_2015.0.jpg",
    "Agora": "posters/Agora_2009.0.jpg",
    "Mystery Men": "posters/Mystery_Men_1999.0.jpg",
    "Hall Pass": "posters/Hall_Pass_2011.0.jpg",
    "The Insider": "posters/The_Insider_1999.0.jpg",
    "The Finest Hours": "posters/The_Finest_Hours_2016.0.jpg",
    "Body of Lies": "posters/Body_of_Lies_2008.0.jpg",
    "Dinner for Schmucks": "posters/Dinner_for_Schmucks_2010.0.jpg",
    "Abraham Lincoln: Vampire Hunter": "posters/Abraham_Lincoln__Vampire_Hunter_2012.0.jpg",
    "Entrapment": "posters/Entrapment_1999.0.jpg",
    "The X Files": "posters/The_X_Files_1998.0.jpg",
    "The Last Legion": "posters/The_Last_Legion_2007.0.jpg",
    "Saving Private Ryan": "posters/Saving_Private_Ryan_1998.0.jpg",
    "Need for Speed": "posters/Need_for_Speed_2014.0.jpg",
    "What Women Want": "posters/What_Women_Want_2000.0.jpg",
    "Ice Age": "posters/Ice_Age_2002.0.jpg",
    "Dreamcatcher": "posters/Dreamcatcher_2003.0.jpg",
    "Lincoln": "posters/Lincoln_2012.0.jpg",
    "The Matrix": "posters/The_Matrix_1999.0.jpg",
    "Apollo 13": "posters/Apollo_13_1995.0.jpg",
    "The Santa Clause 2": "posters/The_Santa_Clause_2_2002.0.jpg",
    "Les Misérables": "posters/Les_Misérables_2012.0.jpg",
    "You've Got Mail": "posters/Youve_Got_Mail_1998.0.jpg",
    "Step Brothers": "posters/Step_Brothers_2008.0.jpg",
    "The Mask of Zorro": "posters/The_Mask_of_Zorro_1998.0.jpg",
    "Due Date": "posters/Due_Date_2010.0.jpg",
    "Unbroken": "posters/Unbroken_2014.0.jpg",
    "Space Cowboys": "posters/Space_Cowboys_2000.0.jpg",
    "Cliffhanger": "posters/Cliffhanger_1993.0.jpg",
    "Broken Arrow": "posters/Broken_Arrow_1996.0.jpg",
    "The Kid": "posters/The_Kid_2000.0.jpg",
    "World Trade Center": "posters/World_Trade_Center_2006.0.jpg",
    "The Dictator": "posters/The_Dictator_2012.0.jpg",
    "Eyes Wide Shut": "posters/Eyes_Wide_Shut_1999.0.jpg",
    "Annie": "posters/Annie_2014.0.jpg",
    "Focus": "posters/Focus_2015.0.jpg",
    "This Means War": "posters/This_Means_War_2012.0.jpg",
    "Blade: Trinity": "posters/Blade__Trinity_2004.0.jpg",
    "Red Dawn": "posters/Red_Dawn_1984.0.jpg",
    "Resident Evil: Retribution": "posters/Resident_Evil__Retribution_2012.0.jpg",
    "Death Race": "posters/Death_Race_2008.0.jpg",
    "The Long Kiss Goodnight": "posters/The_Long_Kiss_Goodnight_1996.0.jpg",
    "Zathura: A Space Adventure": "posters/Zathura__A_Space_Adventure_2005.0.jpg",
    "Fight Club": "posters/Fight_Club_1999.0.jpg",
    "We Are Marshall": "posters/We_Are_Marshall_2006.0.jpg",
    "Hudson Hawk": "posters/Hudson_Hawk_1991.0.jpg",
    "I, Frankenstein": "posters/I,_Frankenstein_2014.0.jpg",
    "Oliver Twist": "posters/Oliver_Twist_2005.0.jpg",
    "Elektra": "posters/Elektra_2005.0.jpg",
    "Sin City: A Dame to Kill For": "posters/Sin_City__A_Dame_to_Kill_For_2014.0.jpg",
    "Random Hearts": "posters/Random_Hearts_1999.0.jpg",
    "Everest": "posters/Everest_2015.0.jpg",
    "Perfume: The Story of a Murderer": "posters/Perfume__The_Story_of_a_Murderer_2006.0.jpg",
    "Austin Powers in Goldmember": "posters/Austin_Powers_in_Goldmember_2002.0.jpg",
    "Astro Boy": "posters/Astro_Boy_2009.0.jpg",
    "Jurassic Park": "posters/Jurassic_Park_1993.0.jpg",
    "Wyatt Earp": "posters/Wyatt_Earp_1994.0.jpg",
    "Clear and Present Danger": "posters/Clear_and_Present_Danger_1994.0.jpg",
    "Dragon Blade": "posters/Dragon_Blade_2015.0.jpg",
    "Little Man": "posters/Little_Man_2006.0.jpg",
    "U-571": "posters/U-571_2000.0.jpg",
    "The American President": "posters/The_American_President_1995.0.jpg",
    "The Love Guru": "posters/The_Love_Guru_2008.0.jpg",
    "3000 Miles to Graceland": "posters/3000_Miles_to_Graceland_2001.0.jpg",
    "The Hateful Eight": "posters/The_Hateful_Eight_2015.0.jpg",
    "Hop": "posters/Hop_2011.0.jpg",
    "300": "posters/300_2006.0.jpg",
    "Meet the Fockers": "posters/Meet_the_Fockers_2004.0.jpg",
    "Marley & Me": "posters/Marley_&_Me_2008.0.jpg",
    "The Green Mile": "posters/The_Green_Mile_1999.0.jpg",
    "Chicken Little": "posters/Chicken_Little_2005.0.jpg",
    "Gone Girl": "posters/Gone_Girl_2014.0.jpg",
    "The Bourne Identity": "posters/The_Bourne_Identity_2002.0.jpg",
    "GoldenEye": "posters/GoldenEye_1995.0.jpg",
    "The General's Daughter": "posters/The_Generals_Daughter_1999.0.jpg",
    "The Truman Show": "posters/The_Truman_Show_1998.0.jpg",
    "The Prince of Egypt": "posters/The_Prince_of_Egypt_1998.0.jpg",
    "Daddy Day Care": "posters/Daddy_Day_Care_2003.0.jpg",
    "2 Guns": "posters/2_Guns_2013.0.jpg",
    "Cats & Dogs": "posters/Cats_&_Dogs_2001.0.jpg",
    "The Italian Job": "posters/The_Italian_Job_2003.0.jpg",
    "Two Weeks Notice": "posters/Two_Weeks_Notice_2002.0.jpg",
    "Antz": "posters/Antz_1998.0.jpg",
    "Couples Retreat": "posters/Couples_Retreat_2009.0.jpg",
    "Days of Thunder": "posters/Days_of_Thunder_1990.0.jpg",
    "Cheaper by the Dozen 2": "posters/Cheaper_by_the_Dozen_2_2005.0.jpg",
    "Maze Runner: The Scorch Trials": "posters/Maze_Runner__The_Scorch_Trials_2015.0.jpg",
    "Eat Pray Love": "posters/Eat_Pray_Love_2010.0.jpg",
    "RED": "posters/RED_2010.0.jpg",
    "Any Given Sunday": "posters/Any_Given_Sunday_1999.0.jpg",
    "The Horse Whisperer": "posters/The_Horse_Whisperer_1998.0.jpg",
    "Collateral": "posters/Collateral_2004.0.jpg",
    "The Scorpion King": "posters/The_Scorpion_King_2002.0.jpg",
    "Ladder 49": "posters/Ladder_49_2004.0.jpg",
    "Jack Reacher": "posters/Jack_Reacher_2012.0.jpg",
    "Deep Blue Sea": "posters/Deep_Blue_Sea_1999.0.jpg",
    "Contagion": "posters/Contagion_2011.0.jpg",
    "Coraline": "posters/Coraline_2009.0.jpg",
    "The Happening": "posters/The_Happening_2008.0.jpg",
    "Man on Fire": "posters/Man_on_Fire_2004.0.jpg",
    "The Shaggy Dog": "posters/The_Shaggy_Dog_2006.0.jpg",
    "Starsky & Hutch": "posters/Starsky_&_Hutch_2004.0.jpg",
    "Jingle All the Way": "posters/Jingle_All_the_Way_1996.0.jpg",
    "Hellboy": "posters/Hellboy_2004.0.jpg",
    "A Civil Action": "posters/A_Civil_Action_1998.0.jpg",
    "ParaNorman": "posters/ParaNorman_2012.0.jpg",
    "The Jackal": "posters/The_Jackal_1997.0.jpg",
    "Paycheck": "posters/Paycheck_2003.0.jpg",
    "The Tale of Despereaux": "posters/The_Tale_of_Despereaux_2008.0.jpg",
    "Under Siege 2: Dark Territory": "posters/Under_Siege_2__Dark_Territory_1995.0.jpg",
    "Jack Ryan: Shadow Recruit": "posters/Jack_Ryan__Shadow_Recruit_2014.0.jpg",
    "Joy": "posters/Joy_2015.0.jpg",
    "London Has Fallen": "posters/London_Has_Fallen_2016.0.jpg",
    "Alien: Resurrection": "posters/Alien__Resurrection_1997.0.jpg",
    "Shooter": "posters/Shooter_2007.0.jpg",
    "The Boxtrolls": "posters/The_Boxtrolls_2014.0.jpg",
    "Practical Magic": "posters/Practical_Magic_1998.0.jpg",
    "The Lego Movie": "posters/The_Lego_Movie_2014.0.jpg",
    "Reign of Fire": "posters/Reign_of_Fire_2002.0.jpg",
    "Gangster Squad": "posters/Gangster_Squad_2013.0.jpg",
    "Year One": "posters/Year_One_2009.0.jpg",
    "Invictus": "posters/Invictus_2009.0.jpg",
    "State of Play": "posters/State_of_Play_2009.0.jpg",
    "Duplicity": "posters/Duplicity_2009.0.jpg",
    "My Favorite Martian": "posters/My_Favorite_Martian_1999.0.jpg",
    "The Sentinel": "posters/The_Sentinel_2006.0.jpg",
    "Planet 51": "posters/Planet_51_2009.0.jpg",
    "Star Trek: Nemesis": "posters/Star_Trek__Nemesis_2002.0.jpg",
    "Intolerable Cruelty": "posters/Intolerable_Cruelty_2003.0.jpg",
    "Edge of Darkness": "posters/Edge_of_Darkness_2010.0.jpg",
    "The Relic": "posters/The_Relic_1997.0.jpg",
    "Analyze That": "posters/Analyze_That_2002.0.jpg",
    "Righteous Kill": "posters/Righteous_Kill_2008.0.jpg",
    "The Soloist": "posters/The_Soloist_2009.0.jpg",
    "The Legend of Bagger Vance": "posters/The_Legend_of_Bagger_Vance_2000.0.jpg",
    "Almost Famous": "posters/Almost_Famous_2000.0.jpg",
    "xXx: State of the Union": "posters/xXx__State_of_the_Union_2005.0.jpg",
    "Priest": "posters/Priest_2011.0.jpg",
    "Sinbad: Legend of the Seven Seas": "posters/Sinbad__Legend_of_the_Seven_Seas_2003.0.jpg",
    "Event Horizon": "posters/Event_Horizon_1997.0.jpg",
    "Dragonfly": "posters/Dragonfly_2002.0.jpg",
    "The Black Dahlia": "posters/The_Black_Dahlia_2006.0.jpg",
    "Flyboys": "posters/Flyboys_2006.0.jpg",
    "The Last Castle": "posters/The_Last_Castle_2001.0.jpg",
    "Supernova": "posters/Supernova_2000.0.jpg",
    "Winter's Tale": "posters/Winters_Tale_2014.0.jpg",
    "The Mortal Instruments: City of Bones": "posters/The_Mortal_Instruments__City_of_Bones_2013.0.jpg",
    "Meet Dave": "posters/Meet_Dave_2008.0.jpg",
    "Dark Water": "posters/Dark_Water_2005.0.jpg",
    "Inkheart": "posters/Inkheart_2008.0.jpg",
    "The Spirit": "posters/The_Spirit_2008.0.jpg",
    "Mortdecai": "posters/Mortdecai_2015.0.jpg",
    "The Monkey King 2": "posters/The_Monkey_King_2_2016.0.jpg",
    "The Great Raid": "posters/The_Great_Raid_2005.0.jpg",
    "Deadpool": "posters/Deadpool_2016.0.jpg",
    "American Sniper": "posters/American_Sniper_2014.0.jpg",
    "Goosebumps": "posters/Goosebumps_2015.0.jpg",
    "Just Like Heaven": "posters/Just_Like_Heaven_2005.0.jpg",
    "The Flintstones in Viva Rock Vegas": "posters/The_Flintstones_in_Viva_Rock_Vegas_2000.0.jpg",
    "Rambo III": "posters/Rambo_III_1988.0.jpg",
    "Leatherheads": "posters/Leatherheads_2008.0.jpg",
    "Did You Hear About the Morgans?": "posters/Did_You_Hear_About_the_Morgans__2009.0.jpg",
    "The Internship": "posters/The_Internship_2013.0.jpg",
    "Resident Evil: Afterlife": "posters/Resident_Evil__Afterlife_2010.0.jpg",
    "Red Tails": "posters/Red_Tails_2012.0.jpg",
    "The Devil's Advocate": "posters/The_Devils_Advocate_1997.0.jpg",
    "That's My Boy": "posters/Thats_My_Boy_2012.0.jpg",
    "DragonHeart": "posters/DragonHeart_1996.0.jpg",
    "After the Sunset": "posters/After_the_Sunset_2004.0.jpg",
    "Ghost Rider: Spirit of Vengeance": "posters/Ghost_Rider__Spirit_of_Vengeance_2011.0.jpg",
    "Captain Corelli's Mandolin": "posters/Captain_Corellis_Mandolin_2001.0.jpg",
    "The Pacifier": "posters/The_Pacifier_2005.0.jpg",
    "Walking Tall": "posters/Walking_Tall_2004.0.jpg",
    "Forrest Gump": "posters/Forrest_Gump_1994.0.jpg",
    "Alvin and the Chipmunks": "posters/Alvin_and_the_Chipmunks_2007.0.jpg",
    "Meet the Parents": "posters/Meet_the_Parents_2000.0.jpg",
    "Pocahontas": "posters/Pocahontas_1995.0.jpg",
    "Superman": "posters/Superman_1978.0.jpg",
    "The Nutty Professor": "posters/The_Nutty_Professor_1996.0.jpg",
    "Hitch": "posters/Hitch_2005.0.jpg",
    "American Wedding": "posters/American_Wedding_2003.0.jpg",
    "Captain Phillips": "posters/Captain_Phillips_2013.0.jpg",
    "Date Night": "posters/Date_Night_2010.0.jpg",
    "Casper": "posters/Casper_1995.0.jpg",
    "The Equalizer": "posters/The_Equalizer_2014.0.jpg",
    "Maid in Manhattan": "posters/Maid_in_Manhattan_2002.0.jpg",
    "Crimson Tide": "posters/Crimson_Tide_1995.0.jpg",
    "The Pursuit of Happyness": "posters/The_Pursuit_of_Happyness_2006.0.jpg",
    "Flightplan": "posters/Flightplan_2005.0.jpg",
    "Disclosure": "posters/Disclosure_1994.0.jpg",
    "City of Angels": "posters/City_of_Angels_1998.0.jpg",
    "Kill Bill: Vol. 1": "posters/Kill_Bill__Vol._1_2003.0.jpg",
    "Kill Bill: Vol. 2": "posters/Kill_Bill__Vol._2_2004.0.jpg",
    "Tango & Cash": "posters/Tango_&_Cash_1989.0.jpg",
    "Death Becomes Her": "posters/Death_Becomes_Her_1992.0.jpg",
    "Shanghai Noon": "posters/Shanghai_Noon_2000.0.jpg",
    "Executive Decision": "posters/Executive_Decision_1996.0.jpg",
    "Mr. Popper's Penguins": "posters/Mr._Poppers_Penguins_2011.0.jpg",
    "The Forbidden Kingdom": "posters/The_Forbidden_Kingdom_2008.0.jpg",
    "Free Birds": "posters/Free_Birds_2013.0.jpg",
    "Alien³": "posters/Alien³_1992.0.jpg",
    "Evita": "posters/Evita_1996.0.jpg",
    "Ronin": "posters/Ronin_1998.0.jpg",
    "The Ghost and the Darkness": "posters/The_Ghost_and_the_Darkness_1996.0.jpg",
    "Paddington": "posters/Paddington_2014.0.jpg",
    "The Watch": "posters/The_Watch_2012.0.jpg",
    "The Hunted": "posters/The_Hunted_2003.0.jpg",
    "Stuck on You": "posters/Stuck_on_You_2003.0.jpg",
    "The Pirates! In an Adventure with Scientists!": "posters/The_Pirates!_In_an_Adventure_with_Scientists!_2012.0.jpg",
    "Changeling": "posters/Changeling_2008.0.jpg",
    "Chain Reaction": "posters/Chain_Reaction_1996.0.jpg",
    "The Fan": "posters/The_Fan_1996.0.jpg",
    "The Phantom of the Opera": "posters/The_Phantom_of_the_Opera_2004.0.jpg",
    "Elizabeth: The Golden Age": "posters/Elizabeth__The_Golden_Age_2007.0.jpg",
    "Æon Flux": "posters/Æon_Flux_2005.0.jpg",
    "Gods and Generals": "posters/Gods_and_Generals_2003.0.jpg",
    "Turbulence": "posters/Turbulence_1997.0.jpg",
    "Muppets Most Wanted": "posters/Muppets_Most_Wanted_2014.0.jpg",
    "Thunderbirds": "posters/Thunderbirds_2004.0.jpg",
    "Burlesque": "posters/Burlesque_2010.0.jpg",
    "Lolita": "posters/Lolita_1962.0.jpg",
    "D-Tox": "posters/D-Tox_2002.0.jpg",
    "Blade II": "posters/Blade_II_2002.0.jpg",
    "Seven Pounds": "posters/Seven_Pounds_2008.0.jpg",
    "Bullet to the Head": "posters/Bullet_to_the_Head_2013.0.jpg",
    "The Godfather: Part III": "posters/The_Godfather__Part_III_1990.0.jpg",
    "Elizabethtown": "posters/Elizabethtown_2005.0.jpg",
    "You, Me and Dupree": "posters/You,_Me_and_Dupree_2006.0.jpg",
    "Superman II": "posters/Superman_II_1980.0.jpg",
    "Gigli": "posters/Gigli_2003.0.jpg",
    "All the King's Men": "posters/All_the_Kings_Men_2006.0.jpg",
    "Shaft": "posters/Shaft_2000.0.jpg",
    "Anastasia": "posters/Anastasia_1997.0.jpg",
    "Moulin Rouge!": "posters/Moulin_Rouge!_2001.0.jpg",
    "Domestic Disturbance": "posters/Domestic_Disturbance_2001.0.jpg",
    "Black Mass": "posters/Black_Mass_2015.0.jpg",
    "Flags of Our Fathers": "posters/Flags_of_Our_Fathers_2006.0.jpg",
    "Law Abiding Citizen": "posters/Law_Abiding_Citizen_2009.0.jpg",
    "Grindhouse": "posters/Grindhouse_2007.0.jpg",
    "Catch Me If You Can": "posters/Catch_Me_If_You_Can_2002.0.jpg",
    "Zero Dark Thirty": "posters/Zero_Dark_Thirty_2012.0.jpg",
    "The Break-Up": "posters/The_Break-Up_2006.0.jpg",
    "Mamma Mia!": "posters/Mamma_Mia!_2008.0.jpg",
    "Valentine's Day": "posters/Valentines_Day_2010.0.jpg",
    "The Dukes of Hazzard": "posters/The_Dukes_of_Hazzard_2005.0.jpg",
    "The Thin Red Line": "posters/The_Thin_Red_Line_1998.0.jpg",
    "The Change-Up": "posters/The_Change-Up_2011.0.jpg",
    "Man on the Moon": "posters/Man_on_the_Moon_1999.0.jpg",
    "Casino": "posters/Casino_1995.0.jpg",
    "From Paris with Love": "posters/From_Paris_with_Love_2010.0.jpg",
    "Me, Myself & Irene": "posters/Me,_Myself_&_Irene_2000.0.jpg",
    "Barnyard": "posters/Barnyard_2006.0.jpg",
    "The Twilight Saga: New Moon": "posters/The_Twilight_Saga__New_Moon_2009.0.jpg",
    "Shrek": "posters/Shrek_2001.0.jpg",
    "The Adjustment Bureau": "posters/The_Adjustment_Bureau_2011.0.jpg",
    "Robin Hood: Prince of Thieves": "posters/Robin_Hood__Prince_of_Thieves_1991.0.jpg",
    "Jerry Maguire": "posters/Jerry_Maguire_1996.0.jpg",
    "Ted": "posters/Ted_2012.0.jpg",
    "As Good as It Gets": "posters/As_Good_as_It_Gets_1997.0.jpg",
    "Patch Adams": "posters/Patch_Adams_1998.0.jpg",
    "Anchorman 2: The Legend Continues": "posters/Anchorman_2__The_Legend_Continues_2013.0.jpg",
    "Mr. Deeds": "posters/Mr._Deeds_2002.0.jpg",
    "Super 8": "posters/Super_8_2011.0.jpg",
    "Erin Brockovich": "posters/Erin_Brockovich_2000.0.jpg",
    "How to Lose a Guy in 10 Days": "posters/How_to_Lose_a_Guy_in_10_Days_2003.0.jpg",
    "22 Jump Street": "posters/22_Jump_Street_2014.0.jpg",
    "Interview with the Vampire": "posters/Interview_with_the_Vampire_1994.0.jpg",
    "Yes Man": "posters/Yes_Man_2008.0.jpg",
    "Central Intelligence": "posters/Central_Intelligence_2016.0.jpg",
    "Daddy's Home": "posters/Daddys_Home_2015.0.jpg",
    "Into the Woods": "posters/Into_the_Woods_2014.0.jpg",
    "Inside Man": "posters/Inside_Man_2006.0.jpg",
    "Payback": "posters/Payback_1999.0.jpg",
    "Congo": "posters/manual/Congo.jpg",
    "We Bought a Zoo": "posters/We_Bought_a_Zoo_2011.0.jpg",
    "Knowing": "posters/Knowing_2009.0.jpg",
    "Failure to Launch": "posters/Failure_to_Launch_2006.0.jpg",
    "The Ring Two": "posters/The_Ring_Two_2005.0.jpg",
    "Crazy, Stupid, Love.": "posters/Crazy,_Stupid,_Love._2011.0.jpg",
    "Garfield": "posters/Garfield_2004.0.jpg",
    "Moneyball": "posters/Moneyball_2011.0.jpg",
    "Outbreak": "posters/Outbreak_1995.0.jpg",
    "Non-Stop": "posters/Non-Stop_2014.0.jpg",
    "Race to Witch Mountain": "posters/Race_to_Witch_Mountain_2009.0.jpg",
    "V for Vendetta": "posters/V_for_Vendetta_2006.0.jpg",
    "Shanghai Knights": "posters/Shanghai_Knights_2003.0.jpg",
    "Curious George": "posters/Curious_George_2006.0.jpg",
    "Herbie Fully Loaded": "posters/Herbie_Fully_Loaded_2005.0.jpg",
    "Don't Say a Word": "posters/Dont_Say_a_Word_2001.0.jpg",
    "Hansel & Gretel: Witch Hunters": "posters/Hansel_&_Gretel__Witch_Hunters_2013.0.jpg",
    "Unfaithful": "posters/Unfaithful_2002.0.jpg",
    "I Am Number Four": "posters/I_Am_Number_Four_2011.0.jpg",
    "Syriana": "posters/Syriana_2005.0.jpg",
    "13 Hours: The Secret Soldiers of Benghazi": "posters/13_Hours__The_Secret_Soldiers_of_Benghazi_2016.0.jpg",
    "The Book of Life": "posters/The_Book_of_Life_2014.0.jpg",
    "Firewall": "posters/Firewall_2006.0.jpg",
    "Absolute Power": "posters/Absolute_Power_1997.0.jpg",
    "G.I. Jane": "posters/G.I._Jane_1997.0.jpg",
    "The Game": "posters/The_Game_1997.0.jpg",
    "Silent Hill": "posters/Silent_Hill_2006.0.jpg",
    "American Reunion": "posters/American_Reunion_2012.0.jpg",
    "The Negotiator": "posters/The_Negotiator_1998.0.jpg",
    "Into the Storm": "posters/Into_the_Storm_2014.0.jpg",
    "Beverly Hills Cop III": "posters/Beverly_Hills_Cop_III_1994.0.jpg",
    "Gremlins 2: The New Batch": "posters/Gremlins_2__The_New_Batch_1990.0.jpg",
    "The Judge": "posters/The_Judge_2014.0.jpg",
    "Resident Evil: Apocalypse": "posters/Resident_Evil__Apocalypse_2004.0.jpg",
    "Bridget Jones: The Edge of Reason": "posters/Bridget_Jones__The_Edge_of_Reason_2004.0.jpg",
    "Out of Time": "posters/Out_of_Time_2003.0.jpg",
    "On Deadly Ground": "posters/On_Deadly_Ground_1994.0.jpg",
    "The Adventures of Sharkboy and Lavagirl": "posters/The_Adventures_of_Sharkboy_and_Lavagirl_2005.0.jpg",
    "The Beach": "posters/The_Beach_2000.0.jpg",
    "Raising Helen": "posters/Raising_Helen_2004.0.jpg",
    "Ninja Assassin": "posters/Ninja_Assassin_2009.0.jpg",
    "Striptease": "posters/Striptease_1996.0.jpg",
    "Marmaduke": "posters/Marmaduke_2010.0.jpg",
    "Hereafter": "posters/Hereafter_2010.0.jpg",
    "Murder by Numbers": "posters/Murder_by_Numbers_2002.0.jpg",
    "Assassins": "posters/Assassins_1995.0.jpg",
    "Hannibal Rising": "posters/Hannibal_Rising_2007.0.jpg",
    "The Story of Us": "posters/The_Story_of_Us_1999.0.jpg",
    "The Host": "posters/The_Host_2006.0.jpg",
    "Basic": "posters/Basic_2003.0.jpg",
    "Blood Work": "posters/Blood_Work_2002.0.jpg",
    "The International": "posters/The_International_2009.0.jpg",
    "Escape from L.A.": "posters/Escape_from_L.A._1996.0.jpg",
    "The Iron Giant": "posters/The_Iron_Giant_1999.0.jpg",
    "The Life Aquatic with Steve Zissou": "posters/The_Life_Aquatic_with_Steve_Zissou_2004.0.jpg",
    "Free State of Jones": "posters/Free_State_of_Jones_2016.0.jpg",
    "The Life of David Gale": "posters/The_Life_of_David_Gale_2003.0.jpg",
    "Run All Night": "posters/Run_All_Night_2015.0.jpg",
    "Eastern Promises": "posters/Eastern_Promises_2007.0.jpg",
    "Into the Blue": "posters/Into_the_Blue_2005.0.jpg",
    "The Messenger: The Story of Joan of Arc": "posters/The_Messenger__The_Story_of_Joan_of_Arc_1999.0.jpg",
    "Your Highness": "posters/Your_Highness_2011.0.jpg",
    "Dream House": "posters/Dream_House_2011.0.jpg",
    "Mad City": "posters/Mad_City_1997.0.jpg",
    "Baby's Day Out": "posters/Babys_Day_Out_1994.0.jpg",
    "The Scarlet Letter": "posters/The_Scarlet_Letter_1995.0.jpg",
    "Fair Game": "posters/Fair_Game_2010.0.jpg",
    "Domino": "posters/Domino_2005.0.jpg",
    "Jade": "posters/Jade_1995.0.jpg",
    "Gamer": "posters/Gamer_2009.0.jpg",
    "Beautiful Creatures": "posters/Beautiful_Creatures_2013.0.jpg",
    "Zoolander 2": "posters/Zoolander_2_2016.0.jpg",
    "The Big Bounce": "posters/The_Big_Bounce_2004.0.jpg",
    "Drive Angry": "posters/Drive_Angry_2011.0.jpg",
    "Street Fighter: The Legend of Chun-Li": "posters/Street_Fighter__The_Legend_of_Chun-Li_2009.0.jpg",
    "The One": "posters/The_One_2001.0.jpg",
    "The Adventures of Ford Fairlane": "posters/The_Adventures_of_Ford_Fairlane_1990.0.jpg",
    "The Boat That Rocked": "posters/The_Boat_That_Rocked_2009.0.jpg",
    "Traffic": "posters/Traffic_2000.0.jpg",
    "Indiana Jones and the Last Crusade": "posters/Indiana_Jones_and_the_Last_Crusade_1989.0.jpg",
    "Chappie": "posters/Chappie_2015.0.jpg",
    "The Bone Collector": "posters/The_Bone_Collector_1999.0.jpg",
    "Panic Room": "posters/Panic_Room_2002.0.jpg",
    "Three Kings": "posters/Three_Kings_1999.0.jpg",
    "Child 44": "posters/Child_44_2015.0.jpg",
    "Rat Race": "posters/Rat_Race_2001.0.jpg",
    "K-PAX": "posters/K-PAX_2001.0.jpg",
    "Bedazzled": "posters/Bedazzled_2000.0.jpg",
    "The Cotton Club": "posters/The_Cotton_Club_1984.0.jpg",
    "3:10 to Yuma": "posters/3_10_to_Yuma_2007.0.jpg",
    "Taken 3": "posters/Taken_3_2014.0.jpg",
    "Out of Sight": "posters/Out_of_Sight_1998.0.jpg",
    "The Cable Guy": "posters/The_Cable_Guy_1996.0.jpg",
    "Dick Tracy": "posters/Dick_Tracy_1990.0.jpg",
    "The Thomas Crown Affair": "posters/The_Thomas_Crown_Affair_1999.0.jpg",
    "Riding in Cars with Boys": "posters/Riding_in_Cars_with_Boys_2001.0.jpg",
    "First Blood": "posters/First_Blood_1982.0.jpg",
    "Happily N'Ever After": "posters/Happily_NEver_After_2006.0.jpg",
    "Mary Reilly": "posters/Mary_Reilly_1996.0.jpg",
    "My Best Friend's Wedding": "posters/My_Best_Friends_Wedding_1997.0.jpg",
    "Insomnia": "posters/Insomnia_2002.0.jpg",
    "Star Trek: First Contact": "posters/Star_Trek__First_Contact_1996.0.jpg",
    "Jonah Hex": "posters/Jonah_Hex_2010.0.jpg",
    "Courage Under Fire": "posters/Courage_Under_Fire_1996.0.jpg",
    "Liar Liar": "posters/Liar_Liar_1997.0.jpg",
    "The Infiltrator": "posters/The_Infiltrator_2016.0.jpg",
    "Inchon": "posters/Inchon_1981.0.jpg",
    "The Flintstones": "posters/The_Flintstones_1994.0.jpg",
    "Taken 2": "posters/Taken_2_2012.0.jpg",
    "Scary Movie 3": "posters/Scary_Movie_3_2003.0.jpg",
    "Miss Congeniality": "posters/Miss_Congeniality_2000.0.jpg",
    "Journey to the Center of the Earth": "posters/Journey_to_the_Center_of_the_Earth_2008.0.jpg",
    "The Princess Diaries 2: Royal Engagement": "posters/The_Princess_Diaries_2__Royal_Engagement_2004.0.jpg",
    "The Pelican Brief": "posters/The_Pelican_Brief_1993.0.jpg",
    "The Client": "posters/The_Client_1994.0.jpg",
    "The Bucket List": "posters/The_Bucket_List_2007.0.jpg",
    "Patriot Games": "posters/Patriot_Games_1992.0.jpg",
    "Monster-in-Law": "posters/Monster-in-Law_2005.0.jpg",
    "Prisoners": "posters/Prisoners_2013.0.jpg",
    "Training Day": "posters/Training_Day_2001.0.jpg",
    "Galaxy Quest": "posters/Galaxy_Quest_1999.0.jpg",
    "Scary Movie 2": "posters/Scary_Movie_2_2001.0.jpg",
    "The Muppets": "posters/The_Muppets_2011.0.jpg",
    "Blade": "posters/Blade_1998.0.jpg",
    "Coach Carter": "posters/Coach_Carter_2005.0.jpg",
    "Changing Lanes": "posters/Changing_Lanes_2002.0.jpg",
    "Anaconda": "posters/Anaconda_1997.0.jpg",
    "Coyote Ugly": "posters/Coyote_Ugly_2000.0.jpg",
    "Love Actually": "posters/Love_Actually_2003.0.jpg",
    "A Bug's Life": "posters/A_Bugs_Life_1998.0.jpg",
    "From Hell": "posters/From_Hell_2001.0.jpg",
    "The Specialist": "posters/The_Specialist_1994.0.jpg",
    "Tin Cup": "posters/Tin_Cup_1996.0.jpg",
    "Kicking & Screaming": "posters/Kicking_&_Screaming_2005.0.jpg",
    "The Hitchhiker's Guide to the Galaxy": "posters/The_Hitchhikers_Guide_to_the_Galaxy_2005.0.jpg",
    "Resident Evil: Extinction": "posters/Resident_Evil__Extinction_2007.0.jpg",
    "Blended": "posters/Blended_2014.0.jpg",
    "Last Holiday": "posters/Last_Holiday_2006.0.jpg",
    "Savages": "posters/Savages_2012.0.jpg",
    "Cellular": "posters/Cellular_2004.0.jpg",
    "Johnny English": "posters/Johnny_English_2003.0.jpg",
    "The Ant Bully": "posters/The_Ant_Bully_2006.0.jpg",
    "Dune": "posters/Dune_1984.0.jpg",
    "Revolutionary Road": "posters/Revolutionary_Road_2008.0.jpg",
    "16 Blocks": "posters/16_Blocks_2006.0.jpg",
    "Babylon A.D.": "posters/Babylon_A.D._2008.0.jpg",
    "Aliens in the Attic": "posters/Aliens_in_the_Attic_2009.0.jpg",
    "The Pledge": "posters/The_Pledge_2001.0.jpg",
    "The Producers": "posters/The_Producers_2005.0.jpg",
    "The Phantom": "posters/The_Phantom_1996.0.jpg",
    "Nixon": "posters/Nixon_1995.0.jpg",
    "The Ghost Writer": "posters/The_Ghost_Writer_2010.0.jpg",
    "Deep Rising": "posters/Deep_Rising_1998.0.jpg",
    "Miracle at St. Anna": "posters/Miracle_at_St._Anna_2008.0.jpg",
    "Bangkok Dangerous": "posters/Bangkok_Dangerous_2008.0.jpg",
    "Big Trouble": "posters/Big_Trouble_2002.0.jpg",
    "Love in the Time of Cholera": "posters/Love_in_the_Time_of_Cholera_2007.0.jpg",
    "Shadow Conspiracy": "posters/Shadow_Conspiracy_1997.0.jpg",
    "Johnny English Reborn": "posters/Johnny_English_Reborn_2011.0.jpg",
    "Argo": "posters/Argo_2012.0.jpg",
    "The Fugitive": "posters/The_Fugitive_1993.0.jpg",
    "The Bounty Hunter": "posters/The_Bounty_Hunter_2010.0.jpg",
    "Sleepers": "posters/Sleepers_1996.0.jpg",
    "Rambo: First Blood Part II": "posters/Rambo__First_Blood_Part_II_1985.0.jpg",
    "Pinocchio": "posters/Pinocchio_1940.0.jpg",
    "Heaven's Gate": "posters/Heavens_Gate_1980.0.jpg",
    "Underworld: Evolution": "posters/Underworld__Evolution_2006.0.jpg",
    "Victor Frankenstein": "posters/Victor_Frankenstein_2015.0.jpg",
    "Finding Forrester": "posters/Finding_Forrester_2000.0.jpg",
    "Unleashed": "posters/Unleashed_2005.0.jpg",
    "The Sweetest Thing": "posters/The_Sweetest_Thing_2002.0.jpg",
    "The Firm": "posters/The_Firm_1993.0.jpg",
    "Charlie St. Cloud": "posters/Charlie_St._Cloud_2010.0.jpg",
    "The Mechanic": "posters/The_Mechanic_2011.0.jpg",
    "21 Jump Street": "posters/21_Jump_Street_2012.0.jpg",
    "Notting Hill": "posters/Notting_Hill_1999.0.jpg",
    "Chicken Run": "posters/Chicken_Run_2000.0.jpg",
    "Along Came Polly": "posters/Along_Came_Polly_2004.0.jpg",
    "Boomerang": "posters/Boomerang_1992.0.jpg",
    "The Heat": "posters/The_Heat_2013.0.jpg",
    "Cleopatra": "posters/Cleopatra_1963.0.jpg",
    "High Crimes": "posters/High_Crimes_2002.0.jpg",
    "The Mothman Prophecies": "posters/The_Mothman_Prophecies_2002.0.jpg",
    "Licence to Kill": "posters/Licence_to_Kill_1989.0.jpg",
    "Red Riding Hood": "posters/Red_Riding_Hood_2011.0.jpg",
    "15 Minutes": "posters/15_Minutes_2001.0.jpg",
    "Super Mario Bros.": "posters/Super_Mario_Bros._1993.0.jpg",
    "Lord of War": "posters/Lord_of_War_2005.0.jpg",
    "Hero": "posters/Hero_2002.0.jpg",
    "One for the Money": "posters/One_for_the_Money_2012.0.jpg",
    "The Interview": "posters/The_Interview_2014.0.jpg",
    "The Warrior's Way": "posters/The_Warriors_Way_2010.0.jpg",
    "Micmacs": "posters/Micmacs_2009.0.jpg",
    "8 Mile": "posters/8_Mile_2002.0.jpg",
    "A Knight's Tale": "posters/A_Knights_Tale_2001.0.jpg",
    "The Sixth Sense": "posters/The_Sixth_Sense_1999.0.jpg",
    "Man on a Ledge": "posters/Man_on_a_Ledge_2012.0.jpg",
    "The Big Year": "posters/The_Big_Year_2011.0.jpg",
    "The Karate Kid": "posters/The_Karate_Kid_1984.0.jpg",
    "American Hustle": "posters/American_Hustle_2013.0.jpg",
    "The Proposal": "posters/The_Proposal_2009.0.jpg",
    "Double Jeopardy": "posters/Double_Jeopardy_1999.0.jpg",
    "Back to the Future Part II": "posters/Back_to_the_Future_Part_II_1989.0.jpg",
    "Lucy": "posters/Lucy_2014.0.jpg",
    "Fifty Shades of Grey": "posters/Fifty_Shades_of_Grey_2015.0.jpg",
    "Spy Kids 3-D: Game Over": "posters/Spy_Kids_3-D__Game_Over_2003.0.jpg",
    "A Time to Kill": "posters/A_Time_to_Kill_1996.0.jpg",
    "Cheaper by the Dozen": "posters/Cheaper_by_the_Dozen_2003.0.jpg",
    "Lone Survivor": "posters/Lone_Survivor_2013.0.jpg",
    "A League of Their Own": "posters/A_League_of_Their_Own_1992.0.jpg",
    "The Conjuring 2": "posters/The_Conjuring_2_2016.0.jpg",
    "The Social Network": "posters/The_Social_Network_2010.0.jpg",
    "He's Just Not That Into You": "posters/Hes_Just_Not_That_Into_You_2009.0.jpg",
    "Scary Movie 4": "posters/Scary_Movie_4_2006.0.jpg",
    "Scream 3": "posters/Scream_3_2000.0.jpg",
    "Back to the Future Part III": "posters/Back_to_the_Future_Part_III_1990.0.jpg",
    "Get Hard": "posters/Get_Hard_2015.0.jpg",
    "Dracula": "posters/Dracula_1992.0.jpg",
    "Julie & Julia": "posters/Julie_&_Julia_2009.0.jpg",
    "42": "posters/42_2013.0.jpg",
    "The Talented Mr. Ripley": "posters/The_Talented_Mr._Ripley_1999.0.jpg",
    "Dumb and Dumber To": "posters/Dumb_and_Dumber_To_2014.0.jpg",
    "Eight Below": "posters/Eight_Below_2006.0.jpg",
    "The Intern": "posters/The_Intern_2015.0.jpg",
    "Ride Along 2": "posters/Ride_Along_2_2016.0.jpg",
    "The Last of the Mohicans": "posters/The_Last_of_the_Mohicans_1992.0.jpg",
    "Ray": "posters/Ray_2004.0.jpg",
    "Sin City": "posters/Sin_City_2005.0.jpg",
    "Vantage Point": "posters/Vantage_Point_2008.0.jpg",
    "I Love You, Man": "posters/I_Love_You,_Man_2009.0.jpg",
    "Shallow Hal": "posters/Shallow_Hal_2001.0.jpg",
    "JFK": "posters/JFK_1991.0.jpg",
    "Big Momma's House 2": "posters/Big_Mommas_House_2_2006.0.jpg",
    "The Mexican": "posters/The_Mexican_2001.0.jpg",
    "17 Again": "posters/17_Again_2009.0.jpg",
    "The Other Woman": "posters/The_Other_Woman_2014.0.jpg",
    "The Final Destination": "posters/The_Final_Destination_2009.0.jpg",
    "Bridge of Spies": "posters/Bridge_of_Spies_2015.0.jpg",
    "Behind Enemy Lines": "posters/Behind_Enemy_Lines_2001.0.jpg",
    "Get Him to the Greek": "posters/Get_Him_to_the_Greek_2010.0.jpg",
    "Shall We Dance?": "posters/Shall_We_Dance__2004.0.jpg",
    "Small Soldiers": "posters/Small_Soldiers_1998.0.jpg",
    "Spawn": "posters/Spawn_1997.0.jpg",
    "The Count of Monte Cristo": "posters/The_Count_of_Monte_Cristo_2002.0.jpg",
    "The Lincoln Lawyer": "posters/The_Lincoln_Lawyer_2011.0.jpg",
    "Unknown": "posters/Unknown_2011.0.jpg",
    "The Prestige": "posters/The_Prestige_2006.0.jpg",
    "Horrible Bosses 2": "posters/Horrible_Bosses_2_2014.0.jpg",
    "Escape from Planet Earth": "posters/Escape_from_Planet_Earth_2013.0.jpg",
    "Apocalypto": "posters/Apocalypto_2006.0.jpg",
    "The Living Daylights": "posters/The_Living_Daylights_1987.0.jpg",
    "Predators": "posters/Predators_2010.0.jpg",
    "Secret Window": "posters/Secret_Window_2004.0.jpg",
    "The Lake House": "posters/The_Lake_House_2006.0.jpg",
    "The Skeleton Key": "posters/The_Skeleton_Key_2005.0.jpg",
    "Made of Honor": "posters/Made_of_Honor_2008.0.jpg",
    "Jersey Boys": "posters/Jersey_Boys_2014.0.jpg",
    "The Rainmaker": "posters/The_Rainmaker_1997.0.jpg",
    "Gothika": "posters/Gothika_2003.0.jpg",
    "Amistad": "posters/Amistad_1997.0.jpg",
    "Aliens vs Predator: Requiem": "posters/Aliens_vs_Predator__Requiem_2007.0.jpg",
    "Music and Lyrics": "posters/Music_and_Lyrics_2007.0.jpg",
    "Paul": "posters/Paul_2011.0.jpg",
    "The Guilt Trip": "posters/The_Guilt_Trip_2012.0.jpg",
    "Scream 4": "posters/Scream_4_2011.0.jpg",
    "8MM": "posters/8MM_1999.0.jpg",
    "The Doors": "posters/The_Doors_1991.0.jpg",
    "Sex Tape": "posters/Sex_Tape_2014.0.jpg",
    "Hanging Up": "posters/Hanging_Up_2000.0.jpg",
    "Final Destination 5": "posters/Final_Destination_5_2011.0.jpg",
    "Pay It Forward": "posters/Pay_It_Forward_2000.0.jpg",
    "Fever Pitch": "posters/Fever_Pitch_2005.0.jpg",
    "The Shadow": "posters/The_Shadow_1994.0.jpg",
    "Extremely Loud & Incredibly Close": "posters/Extremely_Loud_&_Incredibly_Close_2011.0.jpg",
    "Morning Glory": "posters/Morning_Glory_2010.0.jpg",
    "Get Rich or Die Tryin'": "posters/Get_Rich_or_Die_Tryin_2005.0.jpg",
    "The Art of War": "posters/The_Art_of_War_2000.0.jpg",
    "Rent": "posters/Rent_2005.0.jpg",
    "The Out-of-Towners": "posters/The_Out-of-Towners_1999.0.jpg",
    "The Island of Dr. Moreau": "posters/The_Island_of_Dr._Moreau_1996.0.jpg",
    "The Musketeer": "posters/The_Musketeer_2001.0.jpg",
    "Sweet November": "posters/Sweet_November_2001.0.jpg",
    "The Reaping": "posters/The_Reaping_2007.0.jpg",
    "Mean Streets": "posters/Mean_Streets_1973.0.jpg",
    "Renaissance Man": "posters/Renaissance_Man_1994.0.jpg",
    "Colombiana": "posters/Colombiana_2011.0.jpg",
    "Quest for Camelot": "posters/Quest_for_Camelot_1998.0.jpg",
    "City By The Sea": "posters/City_By_The_Sea_2002.0.jpg",
    "Torque": "posters/Torque_2004.0.jpg",
    "Showgirls": "posters/Showgirls_1995.0.jpg",
    "Marie Antoinette": "posters/Marie_Antoinette_2006.0.jpg",
    "Get Carter": "posters/Get_Carter_2000.0.jpg",
    "The Impossible": "posters/The_Impossible_2012.0.jpg",
    "Ishtar": "posters/Ishtar_1987.0.jpg",
    "Fantastic Mr. Fox": "posters/Fantastic_Mr._Fox_2009.0.jpg",
    "Life or Something Like It": "posters/Life_or_Something_Like_It_2002.0.jpg",
    "Memoirs of an Invisible Man": "posters/Memoirs_of_an_Invisible_Man_1992.0.jpg",
    "Amélie": "posters/Amélie_2001.0.jpg",
    "Alfie": "posters/Alfie_2004.0.jpg",
    "Big Miracle": "posters/Big_Miracle_2012.0.jpg",
    "The Deep End of the Ocean": "posters/The_Deep_End_of_the_Ocean_1999.0.jpg",
    "FearDotCom": "posters/FearDotCom_2002.0.jpg",
    "Cirque du Freak: The Vampire's Assistant": "posters/Cirque_du_Freak__The_Vampires_Assistant_2009.0.jpg",
    "Duplex": "posters/Duplex_2003.0.jpg",
    "Universal Soldier: The Return": "posters/Universal_Soldier__The_Return_1999.0.jpg",
    "Pandorum": "posters/Pandorum_2009.0.jpg",
    "Extreme Ops": "posters/Extreme_Ops_2002.0.jpg",
    "Sunshine": "posters/Sunshine_2007.0.jpg",
    "A Thousand Words": "posters/A_Thousand_Words_2012.0.jpg",
    "The Gunman": "posters/The_Gunman_2015.0.jpg",
    "Stormbreaker": "posters/Stormbreaker_2006.0.jpg",
    "Disturbia": "posters/Disturbia_2007.0.jpg",
    "Hackers": "posters/Hackers_1995.0.jpg",
    "Snowpiercer": "posters/Snowpiercer_2013.0.jpg",
    "The Crow": "posters/The_Crow_1994.0.jpg",
    "Baahubali: The Beginning": "posters/Baahubali__The_Beginning_2015.0.jpg",
    "The Time Traveler's Wife": "posters/The_Time_Travelers_Wife_2009.0.jpg",
    "Frankenweenie": "posters/Frankenweenie_2012.0.jpg",
    "Serenity": "posters/Serenity_2005.0.jpg",
    "Against the Ropes": "posters/Against_the_Ropes_2004.0.jpg",
    "Superman III": "posters/Superman_III_1983.0.jpg",
    "Grudge Match": "posters/Grudge_Match_2013.0.jpg",
    "Red Cliff": "posters/Red_Cliff_2008.0.jpg",
    "Sweet Home Alabama": "posters/Sweet_Home_Alabama_2002.0.jpg",
    "The Ugly Truth": "posters/The_Ugly_Truth_2009.0.jpg",
    "Spy Kids 2: The Island of Lost Dreams": "posters/Spy_Kids_2__The_Island_of_Lost_Dreams_2002.0.jpg",
    "Star Trek: Generations": "posters/Star_Trek__Generations_1994.0.jpg",
    "The Grandmaster": "posters/The_Grandmaster_2013.0.jpg",
    "Water for Elephants": "posters/Water_for_Elephants_2011.0.jpg",
    "The Hurricane": "posters/The_Hurricane_1999.0.jpg",
    "Enough": "posters/Enough_2002.0.jpg",
    "Paul Blart: Mall Cop 2": "posters/Paul_Blart__Mall_Cop_2_2015.0.jpg",
    "Angel Eyes": "posters/Angel_Eyes_2001.0.jpg",
    "The Ninth Gate": "posters/The_Ninth_Gate_1999.0.jpg",
    "Extreme Measures": "posters/Extreme_Measures_1996.0.jpg",
    "Rock Star": "posters/Rock_Star_2001.0.jpg",
    "Precious": "posters/Precious_2009.0.jpg",
    "White Squall": "posters/White_Squall_1996.0.jpg",
    "The Thing": "posters/The_Thing_1982.0.jpg",
    "Riddick": "posters/Riddick_2013.0.jpg",
    "Switchback": "posters/Switchback_1997.0.jpg",
    "City of Ember": "posters/City_of_Ember_2008.0.jpg",
    "The Master": "posters/The_Master_2012.0.jpg",
    "Virgin Territory": "posters/Virgin_Territory_2007.0.jpg",
    "The Express": "posters/The_Express_2008.0.jpg",
    "The 5th Wave": "posters/The_5th_Wave_2016.0.jpg",
    "Creed": "posters/Creed_2015.0.jpg",
    "The Town": "posters/The_Town_2010.0.jpg",
    "What to Expect When You're Expecting": "posters/What_to_Expect_When_Youre_Expecting_2012.0.jpg",
    "Burn After Reading": "posters/Burn_After_Reading_2008.0.jpg",
    "Nim's Island": "posters/Nims_Island_2008.0.jpg",
    "Rush": "posters/Rush_2013.0.jpg",
    "Magnolia": "posters/Magnolia_1999.0.jpg",
    "Cop Out": "posters/Cop_Out_2010.0.jpg",
    "How to Be Single": "posters/How_to_Be_Single_2016.0.jpg",
    "Dolphin Tale": "posters/Dolphin_Tale_2011.0.jpg",
    "Twilight": "posters/Twilight_2008.0.jpg",
    "John Q": "posters/John_Q_2002.0.jpg",
    "Blue Streak": "posters/Blue_Streak_1999.0.jpg",
    "We're the Millers": "posters/Were_the_Millers_2013.0.jpg",
    "The Inhabited Island": "posters/The_Inhabited_Island_2008.0.jpg",
    "Breakdown": "posters/Breakdown_1997.0.jpg",
    "Never Say Never Again": "posters/Never_Say_Never_Again_1983.0.jpg",
    "Hot Tub Time Machine": "posters/Hot_Tub_Time_Machine_2010.0.jpg",
    "Dolphin Tale 2": "posters/Dolphin_Tale_2_2014.0.jpg",
    "Reindeer Games": "posters/Reindeer_Games_2000.0.jpg",
    "A Man Apart": "posters/A_Man_Apart_2003.0.jpg",
    "Aloha": "posters/Aloha_2015.0.jpg",
    "The Rite": "posters/The_Rite_2011.0.jpg",
    "Gattaca": "posters/Gattaca_1997.0.jpg",
    "Isn't She Great": "posters/Isnt_She_Great_2000.0.jpg",
    "Space Chimps": "posters/Space_Chimps_2008.0.jpg",
    "The Hangover": "posters/The_Hangover_2009.0.jpg",
    "Ip Man 3": "posters/Ip_Man_3_2015.0.jpg",
    "Austin Powers: The Spy Who Shagged Me": "posters/Austin_Powers__The_Spy_Who_Shagged_Me_1999.0.jpg",
    "Batman": "posters/Batman_1989.0.jpg",
    "Lethal Weapon 3": "posters/Lethal_Weapon_3_1992.0.jpg",
    "The Blind Side": "posters/The_Blind_Side_2009.0.jpg",
    "Spy Kids": "posters/Spy_Kids_2001.0.jpg",
    "Horrible Bosses": "posters/Horrible_Bosses_2011.0.jpg",
    "True Grit": "posters/True_Grit_2010.0.jpg",
    "The Devil Wears Prada": "posters/The_Devil_Wears_Prada_2006.0.jpg",
    "Star Trek: The Motion Picture": "posters/Star_Trek__The_Motion_Picture_1979.0.jpg",
    "Identity Thief": "posters/Identity_Thief_2013.0.jpg",
    "Cape Fear": "posters/Cape_Fear_1991.0.jpg",
    "21": "posters/21_2008.0.jpg",
    "Trainwreck": "posters/Trainwreck_2015.0.jpg",
    "Guess Who": "posters/Guess_Who_2005.0.jpg",
    "The English Patient": "posters/The_English_Patient_1996.0.jpg",
    "L.A. Confidential": "posters/L.A._Confidential_1997.0.jpg",
    "Sky High": "posters/Sky_High_2005.0.jpg",
    "Species": "posters/Species_1995.0.jpg",
    "A Nightmare on Elm Street": "posters/A_Nightmare_on_Elm_Street_1984.0.jpg",
    "The Cell": "posters/The_Cell_2000.0.jpg",
    "Secretariat": "posters/Secretariat_2010.0.jpg",
    "TMNT": "posters/TMNT_2007.0.jpg",
    "Radio": "posters/Radio_2003.0.jpg",
    "Friends with Benefits": "posters/Friends_with_Benefits_2011.0.jpg",
    "Neighbors 2: Sorority Rising": "posters/Neighbors_2__Sorority_Rising_2016.0.jpg",
    "Saving Mr. Banks": "posters/Saving_Mr._Banks_2013.0.jpg",
    "Malcolm X": "posters/Malcolm_X_1992.0.jpg",
    "This Is 40": "posters/This_Is_40_2012.0.jpg",
    "Old Dogs": "posters/Old_Dogs_2009.0.jpg",
    "Underworld: Rise of the Lycans": "posters/Underworld__Rise_of_the_Lycans_2009.0.jpg",
    "License to Wed": "posters/License_to_Wed_2007.0.jpg",
    "Must Love Dogs": "posters/Must_Love_Dogs_2005.0.jpg",
    "Donnie Brasco": "posters/Donnie_Brasco_1997.0.jpg",
    "Resident Evil": "posters/Resident_Evil_2002.0.jpg",
    "Poltergeist": "posters/Poltergeist_1982.0.jpg",
    "Max Payne": "posters/Max_Payne_2008.0.jpg",
    "In Time": "posters/In_Time_2011.0.jpg",
    "The Back-Up Plan": "posters/The_Back-Up_Plan_2010.0.jpg",
    "Something Borrowed": "posters/Something_Borrowed_2011.0.jpg",
    "The Bad News Bears": "posters/The_Bad_News_Bears_1976.0.jpg",
    "Street Fighter": "posters/Street_Fighter_1994.0.jpg",
    "The Pianist": "posters/The_Pianist_2002.0.jpg",
    "House of Wax": "posters/House_of_Wax_2005.0.jpg",
    "Closer": "posters/Closer_2004.0.jpg",
    "J. Edgar": "posters/J._Edgar_2011.0.jpg",
    "Mirrors": "posters/Mirrors_2008.0.jpg",
    "Queen of the Damned": "posters/Queen_of_the_Damned_2002.0.jpg",
    "Predator 2": "posters/Predator_2_1990.0.jpg",
    "Untraceable": "posters/Untraceable_2008.0.jpg",
    "Blast from the Past": "posters/Blast_from_the_Past_1999.0.jpg",
    "Flash Gordon": "posters/Flash_Gordon_1980.0.jpg",
    "Jersey Girl": "posters/Jersey_Girl_2004.0.jpg",
    "Alex Cross": "posters/Alex_Cross_2012.0.jpg",
    "Midnight in the Garden of Good and Evil": "posters/Midnight_in_the_Garden_of_Good_and_Evil_1997.0.jpg",
    "Heist": "posters/Heist_2015.0.jpg",
    "Nanny McPhee and the Big Bang": "posters/Nanny_McPhee_and_the_Big_Bang_2010.0.jpg",
    "The X Files: I Want to Believe": "posters/The_X_Files__I_Want_to_Believe_2008.0.jpg",
    "Ella Enchanted": "posters/Ella_Enchanted_2004.0.jpg",
    "Concussion": "posters/Concussion_2015.0.jpg",
    "Abduction": "posters/Abduction_2011.0.jpg",
    "Valiant": "posters/Valiant_2005.0.jpg",
    "Superhero Movie": "posters/Superhero_Movie_2008.0.jpg",
    "Broken City": "posters/Broken_City_2013.0.jpg",
    "Cursed": "posters/Cursed_2005.0.jpg",
    "Premium Rush": "posters/Premium_Rush_2012.0.jpg",
    "Hot Pursuit": "posters/Hot_Pursuit_2015.0.jpg",
    "The Four Feathers": "posters/The_Four_Feathers_2002.0.jpg",
    "Parker": "posters/Parker_2013.0.jpg",
    "Wimbledon": "posters/Wimbledon_2004.0.jpg",
    "Furry Vengeance": "posters/Furry_Vengeance_2010.0.jpg",
    "Krull": "posters/Krull_1983.0.jpg",
    "Lions for Lambs": "posters/Lions_for_Lambs_2007.0.jpg",
    "Walk Hard: The Dewey Cox Story": "posters/Walk_Hard__The_Dewey_Cox_Story_2007.0.jpg",
    "American Outlaws": "posters/American_Outlaws_2001.0.jpg",
    "The Young Victoria": "posters/The_Young_Victoria_2009.0.jpg",
    "Whiteout": "posters/Whiteout_2009.0.jpg",
    "The Tree of Life": "posters/The_Tree_of_Life_2011.0.jpg",
    "Sabotage": "posters/Sabotage_2014.0.jpg",
    "The Order": "posters/The_Order_2003.0.jpg",
    "Punisher: War Zone": "posters/Punisher__War_Zone_2008.0.jpg",
    "Zoom": "posters/Zoom_2006.0.jpg",
    "The Walk": "posters/The_Walk_2015.0.jpg",
    "A Good Year": "posters/A_Good_Year_2006.0.jpg",
    "Radio Flyer": "posters/Radio_Flyer_1992.0.jpg",
    "Femme Fatale": "posters/Femme_Fatale_2002.0.jpg",
    "The Horseman on the Roof": "posters/The_Horseman_on_the_Roof_1995.0.jpg",
    "Ride with the Devil": "posters/Ride_with_the_Devil_1999.0.jpg",
    "Bandidas": "posters/Bandidas_2006.0.jpg",
    "The Maze Runner": "posters/The_Maze_Runner_2014.0.jpg",
    "Unfinished Business": "posters/Unfinished_Business_2015.0.jpg",
    "The Age of Innocence": "posters/The_Age_of_Innocence_1993.0.jpg",
    "The Fountain": "posters/The_Fountain_2006.0.jpg",
    "Chill Factor": "posters/Chill_Factor_1999.0.jpg",
    "Stolen": "posters/Stolen_2012.0.jpg",
    "Ponyo": "posters/Ponyo_2008.0.jpg",
    "The Longest Ride": "posters/The_Longest_Ride_2015.0.jpg",
    "The Astronaut's Wife": "posters/The_Astronauts_Wife_1999.0.jpg",
    "Mandela: Long Walk to Freedom": "posters/Mandela__Long_Walk_to_Freedom_2013.0.jpg",
    "Reds": "posters/Reds_1981.0.jpg",
    "A Few Good Men": "posters/A_Few_Good_Men_1992.0.jpg",
    "Exit Wounds": "posters/Exit_Wounds_2001.0.jpg",
    "Big Momma's House": "posters/Big_Mommas_House_2000.0.jpg",
    "The Darkest Hour": "posters/The_Darkest_Hour_2011.0.jpg",
    "Step Up Revolution": "posters/Step_Up_Revolution_2012.0.jpg",
    "Snakes on a Plane": "posters/Snakes_on_a_Plane_2006.0.jpg",
    "The Punisher": "posters/The_Punisher_2004.0.jpg",
    "Goal!: The Dream Begins": "posters/Goal!__The_Dream_Begins_2005.0.jpg",
    "Safe": "posters/Safe_2012.0.jpg",
    "Return of the Jedi": "posters/Return_of_the_Jedi_1983.0.jpg",
    "Doomsday": "posters/Doomsday_2008.0.jpg",
    "The Reader": "posters/The_Reader_2008.0.jpg",
    "Wanderlust": "posters/Wanderlust_2012.0.jpg",
    "Elf": "posters/Elf_2003.0.jpg",
    "Phenomenon": "posters/Phenomenon_1996.0.jpg",
    "Nacho Libre": "posters/Nacho_Libre_2006.0.jpg",
    "Bridesmaids": "posters/Bridesmaids_2011.0.jpg",
    "This Is the End": "posters/This_Is_the_End_2013.0.jpg",
    "Stigmata": "posters/Stigmata_1999.0.jpg",
    "Men of Honor": "posters/Men_of_Honor_2000.0.jpg",
    "Takers": "posters/Takers_2010.0.jpg",
    "The Big Wedding": "posters/The_Big_Wedding_2013.0.jpg",
    "Big Mommas: Like Father, Like Son": "posters/Big_Mommas__Like_Father,_Like_Son_2011.0.jpg",
    "Source Code": "posters/Source_Code_2011.0.jpg",
    "Alive": "posters/Alive_1993.0.jpg",
    "The Number 23": "posters/The_Number_23_2007.0.jpg",
    "The Young and Prodigious T.S. Spivet": "posters/The_Young_and_Prodigious_T.S._Spivet_2013.0.jpg",
    "1941": "posters/1941_1979.0.jpg",
    "A History of Violence": "posters/A_History_of_Violence_2005.0.jpg",
    "Transporter 2": "posters/Transporter_2_2005.0.jpg",
    "The Quick and the Dead": "posters/The_Quick_and_the_Dead_1995.0.jpg",
    "Laws of Attraction": "posters/Laws_of_Attraction_2004.0.jpg",
    "Repo Men": "posters/Repo_Men_2010.0.jpg",
    "Dragon Wars: D-War": "posters/Dragon_Wars__D-War_2007.0.jpg",
    "The Incredible Burt Wonderstone": "posters/The_Incredible_Burt_Wonderstone_2013.0.jpg",
    "Cats Don't Dance": "posters/Cats_Dont_Dance_1997.0.jpg",
    "The Good German": "posters/The_Good_German_2006.0.jpg",
    "Apocalypse Now": "posters/Apocalypse_Now_1979.0.jpg",
    "Going the Distance": "posters/Going_the_Distance_2010.0.jpg",
    "Criminal": "posters/Criminal_2016.0.jpg",
    "Out of Africa": "posters/Out_of_Africa_1985.0.jpg",
    "Flight": "posters/Flight_2012.0.jpg",
    "Moonraker": "posters/Moonraker_1979.0.jpg",
    "The Grand Budapest Hotel": "posters/The_Grand_Budapest_Hotel_2014.0.jpg",
    "Hearts in Atlantis": "posters/Hearts_in_Atlantis_2001.0.jpg",
    "Arachnophobia": "posters/Arachnophobia_1990.0.jpg",
    "Frequency": "posters/Frequency_2000.0.jpg",
    "Vacation": "posters/Vacation_2015.0.jpg",
    "Get Shorty": "posters/Get_Shorty_1995.0.jpg",
    "Chicago": "posters/Chicago_2002.0.jpg",
    "Big Daddy": "posters/Big_Daddy_1999.0.jpg",
    "American Pie 2": "posters/American_Pie_2_2001.0.jpg",
    "Toy Story": "posters/Toy_Story_1995.0.jpg",
    "Speed": "posters/Speed_1994.0.jpg",
    "The Vow": "posters/The_Vow_2012.0.jpg",
    "Extraordinary Measures": "posters/Extraordinary_Measures_2010.0.jpg",
    "Remember the Titans": "posters/Remember_the_Titans_2000.0.jpg",
    "The Hunt for Red October": "posters/The_Hunt_for_Red_October_1990.0.jpg",
    "The Butler": "posters/The_Butler_2013.0.jpg",
    "DodgeBall: A True Underdog Story": "posters/DodgeBall__A_True_Underdog_Story_2004.0.jpg",
    "The Addams Family": "posters/The_Addams_Family_1991.0.jpg",
    "Ace Ventura: When Nature Calls": "posters/Ace_Ventura__When_Nature_Calls_1995.0.jpg",
    "The Princess Diaries": "posters/The_Princess_Diaries_2001.0.jpg",
    "The First Wives Club": "posters/The_First_Wives_Club_1996.0.jpg",
    "Se7en": "posters/Se7en_1995.0.jpg",
    "District 9": "posters/District_9_2009.0.jpg",
    "The SpongeBob SquarePants Movie": "posters/The_SpongeBob_SquarePants_Movie_2004.0.jpg",
    "Mystic River": "posters/Mystic_River_2003.0.jpg",
    "Million Dollar Baby": "posters/Million_Dollar_Baby_2004.0.jpg",
    "Analyze This": "posters/Analyze_This_1999.0.jpg",
    "The Notebook": "posters/The_Notebook_2004.0.jpg",
    "27 Dresses": "posters/27_Dresses_2008.0.jpg",
    "Hannah Montana: The Movie": "posters/Hannah_Montana__The_Movie_2009.0.jpg",
    "The Prince of Tides": "posters/The_Prince_of_Tides_1991.0.jpg",
    "Legends of the Fall": "posters/Legends_of_the_Fall_1994.0.jpg",
    "Up in the Air": "posters/Up_in_the_Air_2009.0.jpg",
    "About Schmidt": "posters/About_Schmidt_2002.0.jpg",
    "Warm Bodies": "posters/Warm_Bodies_2013.0.jpg",
    "Looper": "posters/Looper_2012.0.jpg",
    "Babe": "posters/Babe_1995.0.jpg",
    "Hope Springs": "posters/Hope_Springs_2012.0.jpg",
    "Forgetting Sarah Marshall": "posters/Forgetting_Sarah_Marshall_2008.0.jpg",
    "Four Brothers": "posters/Four_Brothers_2005.0.jpg",
    "Baby Mama": "posters/Baby_Mama_2008.0.jpg",
    "Bride Wars": "posters/Bride_Wars_2009.0.jpg",
    "Without a Paddle": "posters/Without_a_Paddle_2004.0.jpg",
    "13 Going on 30": "posters/13_Going_on_30_2004.0.jpg",
    "Midnight in Paris": "posters/Midnight_in_Paris_2011.0.jpg",
    "Blow": "posters/Blow_2001.0.jpg",
    "Message in a Bottle": "posters/Message_in_a_Bottle_1999.0.jpg",
    "Star Trek V: The Final Frontier": "posters/Star_Trek_V__The_Final_Frontier_1989.0.jpg",
    "The Naked Gun 33⅓: The Final Insult": "posters/The_Naked_Gun_33⅓__The_Final_Insult_1994.0.jpg",
    "A View to a Kill": "posters/A_View_to_a_Kill_1985.0.jpg",
    "The Curse of the Were-Rabbit": "posters/The_Curse_of_the_Were-Rabbit_2005.0.jpg",
    "P.S. I Love You": "posters/P.S._I_Love_You_2007.0.jpg",
    "Racing Stripes": "posters/Racing_Stripes_2005.0.jpg",
    "Atonement": "posters/Atonement_2007.0.jpg",
    "Black Rain": "posters/Black_Rain_1989.0.jpg",
    "The Three Stooges": "posters/The_Three_Stooges_2012.0.jpg",
    "Corpse Bride": "posters/Corpse_Bride_2005.0.jpg",
    "Sicario": "posters/Sicario_2015.0.jpg",
    "Southpaw": "posters/Southpaw_2015.0.jpg",
    "Drag Me to Hell": "posters/Drag_Me_to_Hell_2009.0.jpg",
    "The Age of Adaline": "posters/The_Age_of_Adaline_2015.0.jpg",
    "Step Up 3D": "posters/Step_Up_3D_2010.0.jpg",
    "Blue Crush": "posters/Blue_Crush_2002.0.jpg",
    "Stranger Than Fiction": "posters/Stranger_Than_Fiction_2006.0.jpg",
    "30 Days of Night": "posters/30_Days_of_Night_2007.0.jpg",
    "The Cabin in the Woods": "posters/The_Cabin_in_the_Woods_2012.0.jpg",
    "Meet the Spartans": "posters/Meet_the_Spartans_2008.0.jpg",
    "Midnight Run": "posters/Midnight_Run_1988.0.jpg",
    "The Running Man": "posters/The_Running_Man_1987.0.jpg",
    "Little Shop of Horrors": "posters/Little_Shop_of_Horrors_1986.0.jpg",
    "Hanna": "posters/Hanna_2011.0.jpg",
    "Mortal Kombat: Annihilation": "posters/Mortal_Kombat__Annihilation_1997.0.jpg",
    "Larry Crowne": "posters/Larry_Crowne_2011.0.jpg",
    "Carrie": "posters/Carrie_2013.0.jpg",
    "Take the Lead": "posters/Take_the_Lead_2006.0.jpg",
    "Gridiron Gang": "posters/Gridiron_Gang_2006.0.jpg",
    "9": "posters/9_2009.0.jpg",
    "Side Effects": "posters/Side_Effects_2013.0.jpg",
    "Winnie the Pooh": "posters/Winnie_the_Pooh_2011.0.jpg",
    "Dumb and Dumberer: When Harry Met Lloyd": "posters/Dumb_and_Dumberer__When_Harry_Met_Lloyd_2003.0.jpg",
    "Bulworth": "posters/Bulworth_1998.0.jpg",
    "Virtuosity": "posters/Virtuosity_1995.0.jpg",
    "Sanctum": "posters/Sanctum_2011.0.jpg",
    "Little Black Book": "posters/Little_Black_Book_2004.0.jpg",
    "The Five-Year Engagement": "posters/The_Five-Year_Engagement_2012.0.jpg",
    "Mr. 3000": "posters/Mr._3000_2004.0.jpg",
    "The Next Three Days": "posters/The_Next_Three_Days_2010.0.jpg",
    "Ultraviolet": "posters/Ultraviolet_2006.0.jpg",
    "Assault on Precinct 13": "posters/Assault_on_Precinct_13_2005.0.jpg",
    "The Replacement Killers": "posters/The_Replacement_Killers_1998.0.jpg",
    "Fled": "posters/Fled_1996.0.jpg",
    "Love & Other Drugs": "posters/Love_&_Other_Drugs_2010.0.jpg",
    "88 Minutes": "posters/88_Minutes_2007.0.jpg",
    "North Country": "posters/North_Country_2005.0.jpg",
    "The Whole Ten Yards": "posters/The_Whole_Ten_Yards_2004.0.jpg",
    "Howard the Duck": "posters/Howard_the_Duck_1986.0.jpg",
    "Pride and Glory": "posters/Pride_and_Glory_2008.0.jpg",
    "The Cave": "posters/The_Cave_2005.0.jpg",
    "Alex & Emma": "posters/Alex_&_Emma_2003.0.jpg",
    "Wicker Park": "posters/Wicker_Park_2004.0.jpg",
    "Fright Night": "posters/Fright_Night_2011.0.jpg",
    "The New World": "posters/The_New_World_2005.0.jpg",
    "Godsend": "posters/Godsend_2004.0.jpg",
    "Hoodwinked Too! Hood VS. Evil": "posters/Hoodwinked_Too!_Hood_VS._Evil_2011.0.jpg",
    "An Unfinished Life": "posters/An_Unfinished_Life_2005.0.jpg",
    "The Imaginarium of Doctor Parnassus": "posters/The_Imaginarium_of_Doctor_Parnassus_2009.0.jpg",
    "Barney's Version": "posters/Barneys_Version_2010.0.jpg",
    "Runner Runner": "posters/Runner_Runner_2013.0.jpg",
    "Antitrust": "posters/Antitrust_2001.0.jpg",
    "Glory": "posters/Glory_1989.0.jpg",
    "Miss Potter": "posters/Miss_Potter_2006.0.jpg",
    "DOA: Dead or Alive": "posters/DOA__Dead_or_Alive_2006.0.jpg",
    "The Assassination of Jesse James by the Coward Robert Ford": "posters/The_Assassination_of_Jesse_James_by_the_Coward_Robert_Ford_2007.0.jpg",
    "1911": "posters/1911_2011.0.jpg",
    "Machine Gun Preacher": "posters/Machine_Gun_Preacher_2011.0.jpg",
    "Sausage Party": "posters/Sausage_Party_2016.0.jpg",
    "Pitch Perfect 2": "posters/Pitch_Perfect_2_2015.0.jpg",
    "Walk the Line": "posters/Walk_the_Line_2005.0.jpg",
    "Keeping the Faith": "posters/Keeping_the_Faith_2000.0.jpg",
    "Confessions of a Dangerous Mind": "posters/Confessions_of_a_Dangerous_Mind_2002.0.jpg",
    "Serving Sara": "posters/Serving_Sara_2002.0.jpg",
    "The Boss": "posters/The_Boss_2016.0.jpg",
    "Seed of Chucky": "posters/Seed_of_Chucky_2004.0.jpg",
    "The Jacket": "posters/The_Jacket_2005.0.jpg",
    "Aladdin": "posters/Aladdin_1992.0.jpg",
    "Straight Outta Compton": "posters/Straight_Outta_Compton_2015.0.jpg",
    "Indiana Jones and the Temple of Doom": "posters/Indiana_Jones_and_the_Temple_of_Doom_1984.0.jpg",
    "The Rugrats Movie": "posters/The_Rugrats_Movie_1998.0.jpg",
    "Along Came a Spider": "posters/Along_Came_a_Spider_2001.0.jpg",
    "Florence Foster Jenkins": "posters/Florence_Foster_Jenkins_2016.0.jpg",
    "Once Upon a Time in Mexico": "posters/Once_Upon_a_Time_in_Mexico_2003.0.jpg",
    "Die Hard": "posters/Die_Hard_1988.0.jpg",
    "Role Models": "posters/Role_Models_2008.0.jpg",
    "The Big Short": "posters/The_Big_Short_2015.0.jpg",
    "Miracle": "posters/Miracle_2004.0.jpg",
    "Dawn of the Dead": "posters/Dawn_of_the_Dead_2004.0.jpg",
    "The Wedding Planner": "posters/The_Wedding_Planner_2001.0.jpg",
    "Space Pirate Captain Harlock": "posters/Space_Pirate_Captain_Harlock_2013.0.jpg",
    "The Royal Tenenbaums": "posters/The_Royal_Tenenbaums_2001.0.jpg",
    "Identity": "posters/Identity_2003.0.jpg",
    "Last Vegas": "posters/Last_Vegas_2013.0.jpg",
    "For Your Eyes Only": "posters/For_Your_Eyes_Only_1981.0.jpg",
    "Serendipity": "posters/Serendipity_2001.0.jpg",
    "Timecop": "posters/Timecop_1994.0.jpg",
    "Zoolander": "posters/Zoolander_2001.0.jpg",
    "Safe Haven": "posters/Safe_Haven_2013.0.jpg",
    "Hocus Pocus": "posters/Hocus_Pocus_1993.0.jpg",
    "No Reservations": "posters/No_Reservations_2007.0.jpg",
    "Kick-Ass": "posters/Kick-Ass_2010.0.jpg",
    "30 Minutes or Less": "posters/30_Minutes_or_Less_2011.0.jpg",
    "Dracula 2000": "posters/Dracula_2000_2000.0.jpg",
    "Alexander and the Terrible, Horrible, No Good, Very Bad Day": "posters/Alexander_and_the_Terrible,_Horrible,_No_Good,_Very_Bad_Day_2014.0.jpg",
    "Pride & Prejudice": "posters/Pride_&_Prejudice_2005.0.jpg",
    "Blade Runner": "posters/Blade_Runner_1982.0.jpg",
    "Rob Roy": "posters/Rob_Roy_1995.0.jpg",
    "3 Days to Kill": "posters/3_Days_to_Kill_2014.0.jpg",
    "We Own the Night": "posters/We_Own_the_Night_2007.0.jpg",
    "Winged Migration": "posters/Winged_Migration_2001.0.jpg",
    "Just My Luck": "posters/Just_My_Luck_2006.0.jpg",
    "Mystery, Alaska": "posters/Mystery,_Alaska_1999.0.jpg",
    "The Spy Next Door": "posters/The_Spy_Next_Door_2010.0.jpg",
    "A Simple Wish": "posters/A_Simple_Wish_1997.0.jpg",
    "Ghosts of Mars": "posters/Ghosts_of_Mars_2001.0.jpg",
    "Our Brand Is Crisis": "posters/Our_Brand_Is_Crisis_2015.0.jpg",
    "Pride and Prejudice and Zombies": "posters/Pride_and_Prejudice_and_Zombies_2016.0.jpg",
    "Kundun": "posters/Kundun_1997.0.jpg",
    "How to Lose Friends & Alienate People": "posters/How_to_Lose_Friends_&_Alienate_People_2008.0.jpg",
    "Kick-Ass 2": "posters/Kick-Ass_2_2013.0.jpg",
    "Alatriste": "posters/Alatriste_2006.0.jpg",
    "Brick Mansions": "posters/Brick_Mansions_2014.0.jpg",
    "Octopussy": "posters/Octopussy_1983.0.jpg",
    "Knocked Up": "posters/Knocked_Up_2007.0.jpg",
    "My Sister's Keeper": "posters/My_Sisters_Keeper_2009.0.jpg",
    "Welcome Home Roscoe Jenkins": "posters/Welcome_Home_Roscoe_Jenkins_2008.0.jpg",
    "A Passage to India": "posters/A_Passage_to_India_1984.0.jpg",
    "Notes on a Scandal": "posters/Notes_on_a_Scandal_2006.0.jpg",
    "Rendition": "posters/Rendition_2007.0.jpg",
    "Star Trek VI: The Undiscovered Country": "posters/Star_Trek_VI__The_Undiscovered_Country_1991.0.jpg",
    "Kiss the Girls": "posters/Kiss_the_Girls_1997.0.jpg",
    "The Blues Brothers": "posters/The_Blues_Brothers_1980.0.jpg",
    "The Sisterhood of the Traveling Pants 2": "posters/The_Sisterhood_of_the_Traveling_Pants_2_2008.0.jpg",
    "About a Boy": "posters/About_a_Boy_2002.0.jpg",
    "Lake Placid": "posters/Lake_Placid_1999.0.jpg",
    "Lucky Number Slevin": "posters/Lucky_Number_Slevin_2006.0.jpg",
    "The Right Stuff": "posters/The_Right_Stuff_1983.0.jpg",
    "Anonymous": "posters/Anonymous_2011.0.jpg",
    "The NeverEnding Story": "posters/The_NeverEnding_Story_1984.0.jpg",
    "Dark City": "posters/Dark_City_1998.0.jpg",
    "Return to Oz": "posters/Return_to_Oz_1985.0.jpg",
    "The Newton Boys": "posters/The_Newton_Boys_1998.0.jpg",
    "Case 39": "posters/Case_39_2009.0.jpg",
    "Suspect Zero": "posters/Suspect_Zero_2004.0.jpg",
    "Spy Kids: All the Time in the World": "posters/Spy_Kids__All_the_Time_in_the_World_2011.0.jpg",
    "Money Monster": "posters/Money_Monster_2016.0.jpg",
    "Mindhunters": "posters/Mindhunters_2004.0.jpg",
    "What Just Happened": "posters/What_Just_Happened_2008.0.jpg",
    "Paul Blart: Mall Cop": "posters/Paul_Blart__Mall_Cop_2009.0.jpg",
    "Freaky Friday": "posters/Freaky_Friday_2003.0.jpg",
    "The 40 Year Old Virgin": "posters/The_40_Year_Old_Virgin_2005.0.jpg",
    "Shakespeare in Love": "posters/Shakespeare_in_Love_1998.0.jpg",
    "A Walk Among the Tombstones": "posters/A_Walk_Among_the_Tombstones_2014.0.jpg",
    "Kindergarten Cop": "posters/Kindergarten_Cop_1990.0.jpg",
    "Pineapple Express": "posters/Pineapple_Express_2008.0.jpg",
    "Ever After: A Cinderella Story": "posters/Ever_After__A_Cinderella_Story_1998.0.jpg",
    "Open Range": "posters/Open_Range_2003.0.jpg",
    "Flatliners": "posters/Flatliners_1990.0.jpg",
    "A Bridge Too Far": "posters/A_Bridge_Too_Far_1977.0.jpg",
    "Red Eye": "posters/Red_Eye_2005.0.jpg",
    "Final Destination 2": "posters/Final_Destination_2_2003.0.jpg",
    "O Brother, Where Art Thou?": "posters/O_Brother,_Where_Art_Thou__2000.0.jpg",
    "Legion": "posters/Legion_2010.0.jpg",
    "Pain & Gain": "posters/Pain_&_Gain_2013.0.jpg",
    "Clockstoppers": "posters/Clockstoppers_2002.0.jpg",
    "Brothers": "posters/Brothers_2009.0.jpg",
    "Agent Cody Banks 2: Destination London": "posters/Agent_Cody_Banks_2__Destination_London_2004.0.jpg",
    "New Year's Eve": "posters/New_Years_Eve_2011.0.jpg",
    "Original Sin": "posters/Original_Sin_2001.0.jpg",
    "The Raven": "posters/The_Raven_2012.0.jpg",
    "Welcome to Mooseport": "posters/Welcome_to_Mooseport_2004.0.jpg",
    "Highlander: The Final Dimension": "posters/Highlander__The_Final_Dimension_1994.0.jpg",
    "Flipper": "posters/Flipper_1996.0.jpg",
    "Self/less": "posters/Self_less_2015.0.jpg",
    "The Constant Gardener": "posters/The_Constant_Gardener_2005.0.jpg",
    "The Passion of the Christ": "posters/The_Passion_of_the_Christ_2004.0.jpg",
    "Mrs. Doubtfire": "posters/Mrs._Doubtfire_1993.0.jpg",
    "Rain Man": "posters/Rain_Man_1988.0.jpg",
    "Gran Torino": "posters/Gran_Torino_2008.0.jpg",
    "W.": "posters/W._2008.0.jpg",
    "Taken": "posters/Taken_2008.0.jpg",
    "The Best of Me": "posters/The_Best_of_Me_2014.0.jpg",
    "The Bodyguard": "posters/The_Bodyguard_1992.0.jpg",
    "Schindler's List": "posters/Schindlers_List_1993.0.jpg",
    "The Help": "posters/The_Help_2011.0.jpg",
    "The Fifth Estate": "posters/The_Fifth_Estate_2013.0.jpg",
    "Freddy vs. Jason": "posters/Freddy_vs._Jason_2003.0.jpg",
    "Jimmy Neutron: Boy Genius": "posters/Jimmy_Neutron__Boy_Genius_2001.0.jpg",
    "Cloverfield": "posters/Cloverfield_2008.0.jpg",
    "Teenage Mutant Ninja Turtles II: The Secret of the Ooze": "posters/Teenage_Mutant_Ninja_Turtles_II__The_Secret_of_the_Ooze_1991.0.jpg",
    "The Untouchables": "posters/The_Untouchables_1987.0.jpg",
    "No Country for Old Men": "posters/No_Country_for_Old_Men_2007.0.jpg",
    "Ride Along": "posters/Ride_Along_2014.0.jpg",
    "Bridget Jones's Diary": "posters/Bridget_Joness_Diary_2001.0.jpg",
    "Chocolat": "posters/Chocolat_2000.0.jpg",
    "Legally Blonde 2: Red, White & Blonde": "posters/Legally_Blonde_2__Red,_White_&_Blonde_2003.0.jpg",
    "Parental Guidance": "posters/Parental_Guidance_2012.0.jpg",
    "No Strings Attached": "posters/No_Strings_Attached_2011.0.jpg",
    "Tombstone": "posters/Tombstone_1993.0.jpg",
    "Romeo Must Die": "posters/Romeo_Must_Die_2000.0.jpg",
    "The Omen": "posters/The_Omen_1976.0.jpg",
    "Final Destination 3": "posters/Final_Destination_3_2006.0.jpg",
    "The Lucky One": "posters/The_Lucky_One_2012.0.jpg",
    "Bridge to Terabithia": "posters/Bridge_to_Terabithia_2007.0.jpg",
    "Finding Neverland": "posters/Finding_Neverland_2004.0.jpg",
    "The Grey": "posters/The_Grey_2012.0.jpg",
    "Hide and Seek": "posters/Hide_and_Seek_2005.0.jpg",
    "Anchorman: The Legend of Ron Burgundy": "posters/Anchorman__The_Legend_of_Ron_Burgundy_2004.0.jpg",
    "GoodFellas": "posters/GoodFellas_1990.0.jpg",
    "Agent Cody Banks": "posters/Agent_Cody_Banks_2003.0.jpg",
    "Nanny McPhee": "posters/Nanny_McPhee_2005.0.jpg",
    "Scarface": "posters/Scarface_1983.0.jpg",
    "The Last Emperor": "posters/The_Last_Emperor_1987.0.jpg",
    "Contraband": "posters/Contraband_2012.0.jpg",
    "There Will Be Blood": "posters/There_Will_Be_Blood_2007.0.jpg",
    "Undercover Brother": "posters/Undercover_Brother_2002.0.jpg",
    "The Sisterhood of the Traveling Pants": "posters/The_Sisterhood_of_the_Traveling_Pants_2005.0.jpg",
    "Kiss of the Dragon": "posters/Kiss_of_the_Dragon_2001.0.jpg",
    "The House Bunny": "posters/The_House_Bunny_2008.0.jpg",
    "Beauty Shop": "posters/Beauty_Shop_2005.0.jpg",
    "Million Dollar Arm": "posters/Million_Dollar_Arm_2014.0.jpg",
    "The Giver": "posters/The_Giver_2014.0.jpg",
    "Jeepers Creepers 2": "posters/Jeepers_Creepers_2_2003.0.jpg",
    "Good Luck Chuck": "posters/Good_Luck_Chuck_2007.0.jpg",
    "Cradle 2 the Grave": "posters/Cradle_2_the_Grave_2003.0.jpg",
    "The Hours": "posters/The_Hours_2002.0.jpg",
    "She's the Man": "posters/Shes_the_Man_2006.0.jpg",
    "Mr. Bean's Holiday": "posters/Mr._Beans_Holiday_2007.0.jpg",
    "Anacondas: The Hunt for the Blood Orchid": "posters/Anacondas__The_Hunt_for_the_Blood_Orchid_2004.0.jpg",
    "Blood Ties": "posters/Blood_Ties_2013.0.jpg",
    "August Rush": "posters/August_Rush_2007.0.jpg",
    "Elizabeth": "posters/Elizabeth_1998.0.jpg",
    "Bride of Chucky": "posters/Bride_of_Chucky_1998.0.jpg",
    "Tora! Tora! Tora!": "posters/Tora!_Tora!_Tora!_1970.0.jpg",
    "Spice World": "posters/Spice_World_1997.0.jpg",
    "The Sitter": "posters/The_Sitter_2011.0.jpg",
    "The Shawshank Redemption": "posters/The_Shawshank_Redemption_1994.0.jpg",
    "Crocodile Dundee in Los Angeles": "posters/Crocodile_Dundee_in_Los_Angeles_2001.0.jpg",
    "Kingpin": "posters/Kingpin_1996.0.jpg",
    "The Gambler": "posters/The_Gambler_2014.0.jpg",
    "August: Osage County": "posters/August__Osage_County_2013.0.jpg",
    "Ice Princess": "posters/Ice_Princess_2005.0.jpg",
    "A Lot Like Love": "posters/A_Lot_Like_Love_2005.0.jpg",
    "Eddie the Eagle": "posters/Eddie_the_Eagle_2016.0.jpg",
    "He Got Game": "posters/He_Got_Game_1998.0.jpg",
    "Don Juan DeMarco": "posters/Don_Juan_DeMarco_1994.0.jpg",
    "Dear John": "posters/Dear_John_2010.0.jpg",
    "The Losers": "posters/The_Losers_2010.0.jpg",
    "Don't Be Afraid of the Dark": "posters/Dont_Be_Afraid_of_the_Dark_2010.0.jpg",
    "War": "posters/War_2007.0.jpg",
    "Punch-Drunk Love": "posters/Punch-Drunk_Love_2002.0.jpg",
    "EuroTrip": "posters/EuroTrip_2004.0.jpg",
    "The Greatest Game Ever Played": "posters/The_Greatest_Game_Ever_Played_2005.0.jpg",
    "The Box": "posters/The_Box_2009.0.jpg",
    "The Next Best Thing": "posters/The_Next_Best_Thing_2000.0.jpg",
    "My Soul to Take": "posters/My_Soul_to_Take_2010.0.jpg",
    "The Girl Next Door": "posters/The_Girl_Next_Door_2004.0.jpg",
    "Maximum Risk": "posters/Maximum_Risk_1996.0.jpg",
    "Legend": "posters/Legend_2015.0.jpg",
    "Shark Night": "posters/Shark_Night_2011.0.jpg",
    "Draft Day": "posters/Draft_Day_2014.0.jpg",
    "The Conspirator": "posters/The_Conspirator_2010.0.jpg",
    "Lords of Dogtown": "posters/Lords_of_Dogtown_2005.0.jpg",
    "The 33": "posters/The_33_2015.0.jpg",
    "Big Trouble in Little China": "posters/Big_Trouble_in_Little_China_1986.0.jpg",
    "Warrior": "posters/Warrior_2011.0.jpg",
    "Michael Collins": "posters/Michael_Collins_1996.0.jpg",
    "Stop-Loss": "posters/Stop-Loss_2008.0.jpg",
    "Abandon": "posters/Abandon_2002.0.jpg",
    "Brokedown Palace": "posters/Brokedown_Palace_1999.0.jpg",
    "The Possession": "posters/The_Possession_2012.0.jpg",
    "Mrs. Winterbourne": "posters/Mrs._Winterbourne_1996.0.jpg",
    "Straw Dogs": "posters/Straw_Dogs_2011.0.jpg",
    "The Hoax": "posters/The_Hoax_2006.0.jpg",
    "The Road": "posters/The_Road_2009.0.jpg",
    "Sheena": "posters/Sheena_1984.0.jpg",
    "Tank Girl": "posters/Tank_Girl_1995.0.jpg",
    "Blindness": "posters/Blindness_2008.0.jpg",
    "BloodRayne": "posters/BloodRayne_2005.0.jpg",
    "Carnage": "posters/Carnage_2011.0.jpg",
    "Without Limits": "posters/Without_Limits_1998.0.jpg",
    "Me and Orson Welles": "posters/Me_and_Orson_Welles_2009.0.jpg",
    "The Best Offer": "posters/The_Best_Offer_2013.0.jpg",
    "The Bad Lieutenant: Port of Call - New Orleans": "posters/The_Bad_Lieutenant__Port_of_Call_-_New_Orleans_2009.0.jpg",
    "Little White Lies": "posters/Little_White_Lies_2010.0.jpg",
    "Space Dogs": "posters/Space_Dogs_2010.0.jpg",
    "The Counselor": "posters/The_Counselor_2013.0.jpg",
    "Waterloo": "posters/Waterloo_1970.0.jpg",
    "Dangerous Liaisons": "posters/Dangerous_Liaisons_1988.0.jpg",
    "On the Road": "posters/On_the_Road_2012.0.jpg",
    "Star Trek IV: The Voyage Home": "posters/Star_Trek_IV__The_Voyage_Home_1986.0.jpg",
    "Rocky Balboa": "posters/Rocky_Balboa_2006.0.jpg",
    "Scream 2": "posters/Scream_2_1997.0.jpg",
    "Jane Got a Gun": "posters/Jane_Got_a_Gun_2016.0.jpg",
    "Think Like a Man Too": "posters/Think_Like_a_Man_Too_2014.0.jpg",
    "The Whole Nine Yards": "posters/The_Whole_Nine_Yards_2000.0.jpg",
    "Footloose": "posters/Footloose_1984.0.jpg",
    "Old School": "posters/Old_School_2003.0.jpg",
    "The Fisher King": "posters/The_Fisher_King_1991.0.jpg",
    "I Still Know What You Did Last Summer": "posters/I_Still_Know_What_You_Did_Last_Summer_1998.0.jpg",
    "Return to Me": "posters/Return_to_Me_2000.0.jpg",
    "Zack and Miri Make a Porno": "posters/Zack_and_Miri_Make_a_Porno_2008.0.jpg",
    "The Men Who Stare at Goats": "posters/The_Men_Who_Stare_at_Goats_2009.0.jpg",
    "Win a Date with Tad Hamilton!": "posters/Win_a_Date_with_Tad_Hamilton!_2004.0.jpg",
    "Muppets from Space": "posters/Muppets_from_Space_1999.0.jpg",
    "The Wiz": "posters/The_Wiz_1978.0.jpg",
    "Ready to Rumble": "posters/Ready_to_Rumble_2000.0.jpg",
    "Play It to the Bone": "posters/Play_It_to_the_Bone_1999.0.jpg",
    "I Don't Know How She Does It": "posters/I_Dont_Know_How_She_Does_It_2011.0.jpg",
    "Piranha 3D": "posters/Piranha_3D_2010.0.jpg",
    "Meet the Deedles": "posters/Meet_the_Deedles_1998.0.jpg",
    "The Thief and the Cobbler": "posters/The_Thief_and_the_Cobbler_1993.0.jpg",
    "Faster": "posters/Faster_2010.0.jpg",
    "Howl's Moving Castle": "posters/Howls_Moving_Castle_2004.0.jpg",
    "Zombieland": "posters/Zombieland_2009.0.jpg",
    "The Waterboy": "posters/The_Waterboy_1998.0.jpg",
    "The Empire Strikes Back": "posters/The_Empire_Strikes_Back_1980.0.jpg",
    "Bad Boys": "posters/Bad_Boys_1995.0.jpg",
    "The Naked Gun 2½: The Smell of Fear": "posters/The_Naked_Gun_2½__The_Smell_of_Fear_1991.0.jpg",
    "Final Destination": "posters/Final_Destination_2000.0.jpg",
    "The Ides of March": "posters/The_Ides_of_March_2011.0.jpg",
    "Pitch Black": "posters/Pitch_Black_2000.0.jpg",
    "Her": "posters/Her_2013.0.jpg",
    "Joy Ride": "posters/Joy_Ride_2001.0.jpg",
    "Anywhere But Here": "posters/Anywhere_But_Here_1999.0.jpg",
    "Haywire": "posters/Haywire_2011.0.jpg",
    "Jaws: The Revenge": "posters/Jaws__The_Revenge_1987.0.jpg",
    "The End of the Affair": "posters/The_End_of_the_Affair_1999.0.jpg",
    "Harley Davidson and the Marlboro Man": "posters/Harley_Davidson_and_the_Marlboro_Man_1991.0.jpg",
    "In the Valley of Elah": "posters/In_the_Valley_of_Elah_2007.0.jpg",
    "Cheri": "posters/Cheri_2009.0.jpg",
    "Vanity Fair": "posters/Vanity_Fair_2004.0.jpg",
    "Bodyguards and Assassins": "posters/Bodyguards_and_Assassins_2009.0.jpg",
    "1408": "posters/1408_2007.0.jpg",
    "Spaceballs": "posters/Spaceballs_1987.0.jpg",
    "The Water Diviner": "posters/The_Water_Diviner_2014.0.jpg",
    "Ghost": "posters/Ghost_1990.0.jpg",
    "There's Something About Mary": "posters/Theres_Something_About_Mary_1998.0.jpg",
    "The Santa Clause": "posters/The_Santa_Clause_1994.0.jpg",
    "The Rookie": "posters/The_Rookie_2002.0.jpg",
    "The Game Plan": "posters/The_Game_Plan_2007.0.jpg",
    "The Bridges of Madison County": "posters/The_Bridges_of_Madison_County_1995.0.jpg",
    "The Animal": "posters/The_Animal_2001.0.jpg",
    "Gandhi": "posters/Gandhi_1982.0.jpg",
    "The Hundred-Foot Journey": "posters/The_Hundred-Foot_Journey_2014.0.jpg",
    "The Net": "posters/The_Net_1995.0.jpg",
    "I Am Sam": "posters/I_Am_Sam_2001.0.jpg",
    "Son of God": "posters/Son_of_God_2014.0.jpg",
    "Underworld": "posters/Underworld_2003.0.jpg",
    "Derailed": "posters/Derailed_2005.0.jpg",
    "The Informant!": "posters/The_Informant!_2009.0.jpg",
    "Deuce Bigalow: European Gigolo": "posters/Deuce_Bigalow__European_Gigolo_2005.0.jpg",
    "Delivery Man": "posters/Delivery_Man_2013.0.jpg",
    "Saving Silverman": "posters/Saving_Silverman_2001.0.jpg",
    "Diary of a Wimpy Kid: Dog Days": "posters/Diary_of_a_Wimpy_Kid__Dog_Days_2012.0.jpg",
    "Jay and Silent Bob Strike Back": "posters/Jay_and_Silent_Bob_Strike_Back_2001.0.jpg",
    "The Glass House": "posters/The_Glass_House_2001.0.jpg",
    "Hail, Caesar!": "posters/Hail,_Caesar!_2016.0.jpg",
    "Homefront": "posters/Homefront_2013.0.jpg",
    "The Little Vampire": "posters/The_Little_Vampire_2000.0.jpg",
    "RoboCop 3": "posters/RoboCop_3_1993.0.jpg",
    "The Transporter Refueled": "posters/The_Transporter_Refueled_2015.0.jpg",
    "Black Book": "posters/Black_Book_2006.0.jpg",
    "Joyeux Noël": "posters/Joyeux_Noël_2005.0.jpg",
    "Hit & Run": "posters/Hit_&_Run_2012.0.jpg",
    "Before I Go to Sleep": "posters/Before_I_Go_to_Sleep_2014.0.jpg",
    "Sorcerer": "posters/Sorcerer_1977.0.jpg",
    "Stone": "posters/Stone_2010.0.jpg",
    "Out of the Furnace": "posters/Out_of_the_Furnace_2013.0.jpg",
    "Michael Clayton": "posters/Michael_Clayton_2007.0.jpg",
    "Underdogs": "posters/Underdogs_2013.0.jpg",
    "To Rome with Love": "posters/To_Rome_with_Love_2012.0.jpg",
    "Firefox": "posters/Firefox_1982.0.jpg",
    "Teenage Mutant Ninja Turtles III": "posters/Teenage_Mutant_Ninja_Turtles_III_1993.0.jpg",
    "Hardball": "posters/Hardball_2001.0.jpg",
    "Silver Linings Playbook": "posters/Silver_Linings_Playbook_2012.0.jpg",
    "Freedom Writers": "posters/Freedom_Writers_2007.0.jpg",
    "The Transporter": "posters/The_Transporter_2002.0.jpg",
    "Never Back Down": "posters/Never_Back_Down_2008.0.jpg",
    "The Rage: Carrie 2": "posters/The_Rage__Carrie_2_1999.0.jpg",
    "Away We Go": "posters/Away_We_Go_2009.0.jpg",
    "Swing Vote": "posters/Swing_Vote_2008.0.jpg",
    "Moonlight Mile": "posters/Moonlight_Mile_2002.0.jpg",
    "The Beaver": "posters/The_Beaver_2011.0.jpg",
    "The Best Little Whorehouse in Texas": "posters/The_Best_Little_Whorehouse_in_Texas_1982.0.jpg",
    "eXistenZ": "posters/eXistenZ_1999.0.jpg",
    "Raiders of the Lost Ark": "posters/Raiders_of_the_Lost_Ark_1981.0.jpg",
    "Home Alone 2: Lost in New York": "posters/Home_Alone_2__Lost_in_New_York_1992.0.jpg",
    "Close Encounters of the Third Kind": "posters/Close_Encounters_of_the_Third_Kind_1977.0.jpg",
    "Pulse": "posters/Pulse_2006.0.jpg",
    "Beverly Hills Cop II": "posters/Beverly_Hills_Cop_II_1987.0.jpg",
    "Bringing Down the House": "posters/Bringing_Down_the_House_2003.0.jpg",
    "The Silence of the Lambs": "posters/The_Silence_of_the_Lambs_1991.0.jpg",
    "Wayne's World": "posters/Waynes_World_1992.0.jpg",
    "Jackass 3D": "posters/Jackass_3D_2010.0.jpg",
    "Jaws 2": "posters/Jaws_2_1978.0.jpg",
    "Beverly Hills Chihuahua": "posters/Beverly_Hills_Chihuahua_2008.0.jpg",
    "The Conjuring": "posters/The_Conjuring_2013.0.jpg",
    "Are We There Yet?": "posters/Are_We_There_Yet__2005.0.jpg",
    "Tammy": "posters/Tammy_2014.0.jpg",
    "School of Rock": "posters/School_of_Rock_2003.0.jpg",
    "Mortal Kombat": "posters/Mortal_Kombat_1995.0.jpg",
    "White Chicks": "posters/White_Chicks_2004.0.jpg",
    "The Descendants": "posters/The_Descendants_2011.0.jpg",
    "12 Years a Slave": "posters/12_Years_a_Slave_2013.0.jpg",
    "Drumline": "posters/Drumline_2002.0.jpg",
    "Why Did I Get Married Too?": "posters/Why_Did_I_Get_Married_Too__2010.0.jpg",
    "Edward Scissorhands": "posters/Edward_Scissorhands_1990.0.jpg",
    "Me Before You": "posters/Me_Before_You_2016.0.jpg",
    "The French Connection": "posters/The_French_Connection_1971.0.jpg",
    "Bad Moms": "posters/Bad_Moms_2016.0.jpg",
    "Date Movie": "posters/Date_Movie_2006.0.jpg",
    "Return to Never Land": "posters/Return_to_Never_Land_2002.0.jpg",
    "Selma": "posters/Selma_2014.0.jpg",
    "The Jungle Book 2": "posters/The_Jungle_Book_2_2003.0.jpg",
    "Boogeyman": "posters/Boogeyman_2005.0.jpg",
    "Premonition": "posters/Premonition_2007.0.jpg",
    "The Tigger Movie": "posters/The_Tigger_Movie_2000.0.jpg",
    "Orphan": "posters/Orphan_2009.0.jpg",
    "Max": "posters/Max_2015.0.jpg",
    "Epic Movie": "posters/Epic_Movie_2007.0.jpg",
    "Spotlight": "posters/Spotlight_2015.0.jpg",
    "Lakeview Terrace": "posters/Lakeview_Terrace_2008.0.jpg",
    "The Grudge 2": "posters/The_Grudge_2_2006.0.jpg",
    "How Stella Got Her Groove Back": "posters/How_Stella_Got_Her_Groove_Back_1998.0.jpg",
    "Man of the Year": "posters/Man_of_the_Year_2006.0.jpg",
    "The Black Hole": "posters/The_Black_Hole_1979.0.jpg",
    "The American": "posters/The_American_2010.0.jpg",
    "Selena": "posters/Selena_1997.0.jpg",
    "Vampires Suck": "posters/Vampires_Suck_2010.0.jpg",
    "Babel": "posters/Babel_2006.0.jpg",
    "This Is Where I Leave You": "posters/This_Is_Where_I_Leave_You_2014.0.jpg",
    "Doubt": "posters/Doubt_2008.0.jpg",
    "Team America: World Police": "posters/Team_America__World_Police_2004.0.jpg",
    "Texas Chainsaw 3D": "posters/Texas_Chainsaw_3D_2013.0.jpg",
    "Scary Movie 5": "posters/Scary_Movie_5_2013.0.jpg",
    "Paint Your Wagon": "posters/Paint_Your_Wagon_1969.0.jpg",
    "Milk": "posters/Milk_2008.0.jpg",
    "Risen": "posters/Risen_2016.0.jpg",
    "Ghost Ship": "posters/Ghost_Ship_2002.0.jpg",
    "A Very Harold & Kumar Christmas": "posters/A_Very_Harold_&_Kumar_Christmas_2011.0.jpg",
    "Wild Things": "posters/Wild_Things_1998.0.jpg",
    "The Debt": "posters/The_Debt_2010.0.jpg",
    "High Fidelity": "posters/High_Fidelity_2000.0.jpg",
    "The Bank Job": "posters/The_Bank_Job_2008.0.jpg",
    "Eternal Sunshine of the Spotless Mind": "posters/Eternal_Sunshine_of_the_Spotless_Mind_2004.0.jpg",
    "You Again": "posters/You_Again_2010.0.jpg",
    "Street Kings": "posters/Street_Kings_2008.0.jpg",
    "The World's End": "posters/The_Worlds_End_2013.0.jpg",
    "Daybreakers": "posters/Daybreakers_2009.0.jpg",
    "She's Out of My League": "posters/Shes_Out_of_My_League_2010.0.jpg",
    "Monte Carlo": "posters/Monte_Carlo_2011.0.jpg",
    "Stay Alive": "posters/Stay_Alive_2006.0.jpg",
    "Alpha and Omega": "posters/Alpha_and_Omega_2010.0.jpg",
    "The Covenant": "posters/The_Covenant_2006.0.jpg",
    "Shorts": "posters/Shorts_2009.0.jpg",
    "To Die For": "posters/To_Die_For_1995.0.jpg",
    "Nerve": "posters/Nerve_2016.0.jpg",
    "Appaloosa": "posters/Appaloosa_2008.0.jpg",
    "Psycho": "posters/Psycho_1960.0.jpg",
    "My Best Friend's Girl": "posters/My_Best_Friends_Girl_2008.0.jpg",
    "Endless Love": "posters/Endless_Love_2014.0.jpg",
    "Under the Rainbow": "posters/Under_the_Rainbow_1981.0.jpg",
    "Ladyhawke": "posters/Ladyhawke_1985.0.jpg",
    "Simon Birch": "posters/Simon_Birch_1998.0.jpg",
    "Reign Over Me": "posters/Reign_Over_Me_2007.0.jpg",
    "Into the Wild": "posters/Into_the_Wild_2007.0.jpg",
    "School for Scoundrels": "posters/School_for_Scoundrels_2006.0.jpg",
    "Silent Hill: Revelation 3D": "posters/Silent_Hill__Revelation_3D_2012.0.jpg",
    "From Dusk Till Dawn": "posters/From_Dusk_Till_Dawn_1996.0.jpg",
    "Kung Fu Hustle": "posters/Kung_Fu_Hustle_2004.0.jpg",
    "The Kite Runner": "posters/The_Kite_Runner_2007.0.jpg",
    "21 Grams": "posters/21_Grams_2003.0.jpg",
    "Paparazzi": "posters/Paparazzi_2004.0.jpg",
    "A Guy Thing": "posters/A_Guy_Thing_2003.0.jpg",
    "Capitalism: A Love Story": "posters/Capitalism__A_Love_Story_2009.0.jpg",
    "The Greatest Story Ever Told": "posters/The_Greatest_Story_Ever_Told_1965.0.jpg",
    "Secret in Their Eyes": "posters/Secret_in_Their_Eyes_2015.0.jpg",
    "Disaster Movie": "posters/Disaster_Movie_2008.0.jpg",
    "Armored": "posters/Armored_2009.0.jpg",
    "The Man Who Knew Too Little": "posters/The_Man_Who_Knew_Too_Little_1997.0.jpg",
    "What's Your Number?": "posters/Whats_Your_Number__2011.0.jpg",
    "Lockout": "posters/Lockout_2012.0.jpg",
    "Crank: High Voltage": "posters/Crank__High_Voltage_2009.0.jpg",
    "One Night with the King": "posters/One_Night_with_the_King_2006.0.jpg",
    "The Quiet American": "posters/The_Quiet_American_2002.0.jpg",
    "The Weather Man": "posters/The_Weather_Man_2005.0.jpg",
    "Undisputed": "posters/Undisputed_2002.0.jpg",
    "12 Rounds": "posters/12_Rounds_2009.0.jpg",
    "Let Me In": "posters/Let_Me_In_2010.0.jpg",
    "Triple 9": "posters/Triple_9_2016.0.jpg",
    "Deconstructing Harry": "posters/Deconstructing_Harry_1997.0.jpg",
    "Burnt": "posters/Burnt_2015.0.jpg",
    "Death Sentence": "posters/Death_Sentence_2007.0.jpg",
    "Code Name: The Cleaner": "posters/Code_Name__The_Cleaner_2007.0.jpg",
    "Connie and Carla": "posters/Connie_and_Carla_2004.0.jpg",
    "Sweet Charity": "posters/Sweet_Charity_1969.0.jpg",
    "Inherent Vice": "posters/Inherent_Vice_2014.0.jpg",
    "Battle of the Year": "posters/Battle_of_the_Year_2013.0.jpg",
    "An American Carol": "posters/An_American_Carol_2008.0.jpg",
    "Machete Kills": "posters/Machete_Kills_2013.0.jpg",
    "Little Boy": "posters/Little_Boy_2015.0.jpg",
    "A Dangerous Method": "posters/A_Dangerous_Method_2011.0.jpg",
    "A Scanner Darkly": "posters/A_Scanner_Darkly_2006.0.jpg",
    "Alone in the Dark": "posters/Alone_in_the_Dark_2005.0.jpg",
    "Bandslam": "posters/Bandslam_2009.0.jpg",
    "A Most Violent Year": "posters/A_Most_Violent_Year_2014.0.jpg",
    "I'm Not There.": "posters/Im_Not_There._2007.0.jpg",
    "The Cold Light of Day": "posters/The_Cold_Light_of_Day_2012.0.jpg",
    "The Brothers Bloom": "posters/The_Brothers_Bloom_2008.0.jpg",
    "Princess Mononoke": "posters/Princess_Mononoke_1997.0.jpg",
    "The Proposition": "posters/The_Proposition_2005.0.jpg",
    "Marci X": "posters/Marci_X_2003.0.jpg",
    "Equilibrium": "posters/Equilibrium_2002.0.jpg",
    "The Children of Huang Shi": "posters/The_Children_of_Huang_Shi_2008.0.jpg",
    "By the Sea": "posters/By_the_Sea_2015.0.jpg",
    "Rapa Nui": "posters/Rapa_Nui_1994.0.jpg",
    "Dylan Dog: Dead of Night": "posters/Dylan_Dog__Dead_of_Night_2011.0.jpg",
    "The Tempest": "posters/The_Tempest_2010.0.jpg",
    "The Frozen Ground": "posters/The_Frozen_Ground_2013.0.jpg",
    "Dances with Wolves": "posters/Dances_with_Wolves_1990.0.jpg",
    "Bad Teacher": "posters/Bad_Teacher_2011.0.jpg",
    "Sea of Love": "posters/Sea_of_Love_1989.0.jpg",
    "A Cinderella Story": "posters/A_Cinderella_Story_2004.0.jpg",
    "Scream": "posters/Scream_1996.0.jpg",
    "The Shining": "posters/The_Shining_1980.0.jpg",
    "Back to the Future": "posters/Back_to_the_Future_1985.0.jpg",
    "House on Haunted Hill": "posters/House_on_Haunted_Hill_1999.0.jpg",
    "The Switch": "posters/The_Switch_2010.0.jpg",
    "Just Married": "posters/Just_Married_2003.0.jpg",
    "The Devil's Double": "posters/The_Devils_Double_2011.0.jpg",
    "The Crazies": "posters/The_Crazies_2010.0.jpg",
    "Spirited Away": "posters/Spirited_Away_2001.0.jpg",
    "The Bounty": "posters/The_Bounty_1984.0.jpg",
    "Sex Drive": "posters/Sex_Drive_2008.0.jpg",
    "Leap Year": "posters/Leap_Year_2010.0.jpg",
    "The Fall of the Roman Empire": "posters/The_Fall_of_the_Roman_Empire_1964.0.jpg",
    "Take Me Home Tonight": "posters/Take_Me_Home_Tonight_2011.0.jpg",
    "The Nutcracker": "posters/The_Nutcracker_1993.0.jpg",
    "The Amityville Horror": "posters/The_Amityville_Horror_2005.0.jpg",
    "Adaptation.": "posters/Adaptation._2002.0.jpg",
    "Land of the Dead": "posters/Land_of_the_Dead_2005.0.jpg",
    "Fear and Loathing in Las Vegas": "posters/Fear_and_Loathing_in_Las_Vegas_1998.0.jpg",
    "The Invention of Lying": "posters/The_Invention_of_Lying_2009.0.jpg",
    "Neighbors": "posters/Neighbors_2014.0.jpg",
    "The Mask": "posters/The_Mask_1994.0.jpg",
    "Big": "posters/Big_1988.0.jpg",
    "Borat: Cultural Learnings of America for Make Benefit Glorious Nation of Kazakhstan": "posters/Borat__Cultural_Learnings_of_America_for_Make_Benefit_Glorious_Nation_of_Kazakhstan_2006.0.jpg",
    "Legally Blonde": "posters/Legally_Blonde_2001.0.jpg",
    "Star Trek III: The Search for Spock": "posters/Star_Trek_III__The_Search_for_Spock_1984.0.jpg",
    "The Exorcism of Emily Rose": "posters/The_Exorcism_of_Emily_Rose_2005.0.jpg",
    "Deuce Bigalow: Male Gigolo": "posters/Deuce_Bigalow__Male_Gigolo_1999.0.jpg",
    "Left Behind": "posters/manual/Left Behind.jpg",
    "Barbershop 2:  Back in Business": "posters/Barbershop_2___Back_in_Business_2004.0.jpg",
    "Bad Santa": "posters/Bad_Santa_2003.0.jpg",
    "Austin Powers: International Man of Mystery": "posters/Austin_Powers__International_Man_of_Mystery_1997.0.jpg",
    "My Big Fat Greek Wedding 2": "posters/My_Big_Fat_Greek_Wedding_2_2016.0.jpg",
    "Diary of a Wimpy Kid: Rodrick Rules": "posters/Diary_of_a_Wimpy_Kid__Rodrick_Rules_2011.0.jpg",
    "Predator": "posters/Predator_1987.0.jpg",
    "Amadeus": "posters/Amadeus_1984.0.jpg",
    "Mean Girls": "posters/Mean_Girls_2004.0.jpg",
    "Gosford Park": "posters/Gosford_Park_2001.0.jpg",
    "Peggy Sue Got Married": "posters/Peggy_Sue_Got_Married_1986.0.jpg",
    "Birdman": "posters/Birdman_2014.0.jpg",
    "Blue Jasmine": "posters/Blue_Jasmine_2013.0.jpg",
    "United 93": "posters/United_93_2006.0.jpg",
    "Honey": "posters/Honey_2003.0.jpg",
    "The Fog": "posters/The_Fog_1980.0.jpg",
    "Soul Surfer": "posters/Soul_Surfer_2011.0.jpg",
    "Catch-22": "posters/Catch-22_1970.0.jpg",
    "Conan the Destroyer": "posters/Conan_the_Destroyer_1984.0.jpg",
    "Raging Bull": "posters/Raging_Bull_1980.0.jpg",
    "Love Happens": "posters/Love_Happens_2009.0.jpg",
    "127 Hours": "posters/127_Hours_2010.0.jpg",
    "Center Stage": "posters/Center_Stage_2000.0.jpg",
    "Love the Coopers": "posters/Love_the_Coopers_2015.0.jpg",
    "Catch That Kid": "posters/Catch_That_Kid_2004.0.jpg",
    "Steve Jobs": "posters/Steve_Jobs_2015.0.jpg",
    "The Legend of the Lone Ranger": "posters/The_Legend_of_the_Lone_Ranger_1981.0.jpg",
    "The Tailor of Panama": "posters/The_Tailor_of_Panama_2001.0.jpg",
    "Blow Out": "posters/Blow_Out_1981.0.jpg",
    "Getaway": "posters/Getaway_2013.0.jpg",
    "The Ice Storm": "posters/The_Ice_Storm_1997.0.jpg",
    "And So It Goes": "posters/And_So_It_Goes_2014.0.jpg",
    "Nine 1/2 Weeks": "posters/Nine_1_2_Weeks_1986.0.jpg",
    "Dragonslayer": "posters/Dragonslayer_1981.0.jpg",
    "Ed Wood": "posters/Ed_Wood_1994.0.jpg",
    "Labor Day": "posters/Labor_Day_2013.0.jpg",
    "Mongol: The Rise of Genghis Khan": "posters/Mongol__The_Rise_of_Genghis_Khan_2007.0.jpg",
    "RockNRolla": "posters/RockNRolla_2008.0.jpg",
    "Mao's Last Dancer": "posters/Maos_Last_Dancer_2009.0.jpg",
    "Midnight Special": "posters/Midnight_Special_2016.0.jpg",
    "The Railway Man": "posters/The_Railway_Man_2013.0.jpg",
    "The Wraith": "posters/The_Wraith_1986.0.jpg",
    "Salton Sea": "posters/Salton_Sea_2002.0.jpg",
    "Metallica: Through the Never": "posters/Metallica__Through_the_Never_2013.0.jpg",
    "The Informers": "posters/The_Informers_2008.0.jpg",
    "Carlos": "posters/Carlos_2010.0.jpg",
    "Day of the Dead": "posters/Day_of_the_Dead_1985.0.jpg",
    "Renaissance": "posters/Renaissance_2006.0.jpg",
    "Red Sonja": "posters/Red_Sonja_1985.0.jpg",
    "Red Lights": "posters/Red_Lights_2012.0.jpg",
    "Superbad": "posters/Superbad_2007.0.jpg",
    "Step Up 2: The Streets": "posters/Step_Up_2__The_Streets_2008.0.jpg",
    "Hoodwinked!": "posters/Hoodwinked!_2005.0.jpg",
    "Hotel Rwanda": "posters/Hotel_Rwanda_2004.0.jpg",
    "Hitman": "posters/Hitman_2007.0.jpg",
    "Black Nativity": "posters/Black_Nativity_2013.0.jpg",
    "The Prince": "posters/The_Prince_2014.0.jpg",
    "Aliens": "posters/Aliens_1986.0.jpg",
    "My Fair Lady": "posters/My_Fair_Lady_1964.0.jpg",
    "I Know What You Did Last Summer": "posters/I_Know_What_You_Did_Last_Summer_1997.0.jpg",
    "Let's Be Cops": "posters/Lets_Be_Cops_2014.0.jpg",
    "Sideways": "posters/Sideways_2004.0.jpg",
    "Beerfest": "posters/Beerfest_2006.0.jpg",
    "Halloween": "posters/Halloween_1978.0.jpg",
    "The Best Man Holiday": "posters/The_Best_Man_Holiday_2013.0.jpg",
    "Smokin' Aces": "posters/Smokin_Aces_2006.0.jpg",
    "Saw: The Final Chapter": "posters/Saw__The_Final_Chapter_2010.0.jpg",
    "A Night at the Roxbury": "posters/A_Night_at_the_Roxbury_1998.0.jpg",
    "Beastly": "posters/Beastly_2011.0.jpg",
    "The Hills Have Eyes": "posters/The_Hills_Have_Eyes_2006.0.jpg",
    "ATL": "posters/ATL_2006.0.jpg",
    "Pitch Perfect": "posters/Pitch_Perfect_2012.0.jpg",
    "Summer Catch": "posters/Summer_Catch_2001.0.jpg",
    "Brooklyn's Finest": "posters/Brooklyns_Finest_2009.0.jpg",
    "55 Days at Peking": "posters/55_Days_at_Peking_1963.0.jpg",
    "Evil Dead": "posters/Evil_Dead_2013.0.jpg",
    "My Life in Ruins": "posters/My_Life_in_Ruins_2009.0.jpg",
    "American Dreamz": "posters/American_Dreamz_2006.0.jpg",
    "Superman IV: The Quest for Peace": "posters/Superman_IV__The_Quest_for_Peace_1987.0.jpg",
    "Running Scared": "posters/Running_Scared_2006.0.jpg",
    "The Illusionist": "posters/The_Illusionist_2006.0.jpg",
    "Roar": "posters/Roar_1981.0.jpg",
    "Veronica Guerin": "posters/Veronica_Guerin_2003.0.jpg",
    "Escobar: Paradise Lost": "posters/Escobar__Paradise_Lost_2014.0.jpg",
    "Southland Tales": "posters/Southland_Tales_2006.0.jpg",
    "Damnation Alley": "posters/Damnation_Alley_1977.0.jpg",
    "The Apparition": "posters/The_Apparition_2012.0.jpg",
    "Fur: An Imaginary Portrait of Diane Arbus": "posters/Fur__An_Imaginary_Portrait_of_Diane_Arbus_2006.0.jpg",
    "Wall Street": "posters/Wall_Street_1987.0.jpg",
    "Sense and Sensibility": "posters/Sense_and_Sensibility_1995.0.jpg",
    "Becoming Jane": "posters/Becoming_Jane_2007.0.jpg",
    "Sydney White": "posters/Sydney_White_2007.0.jpg",
    "House of Sand and Fog": "posters/House_of_Sand_and_Fog_2003.0.jpg",
    "Dead Poets Society": "posters/Dead_Poets_Society_1989.0.jpg",
    "Dumb and Dumber": "posters/Dumb_and_Dumber_1994.0.jpg",
    "When Harry Met Sally...": "posters/When_Harry_Met_Sally..._1989.0.jpg",
    "The Verdict": "posters/The_Verdict_1982.0.jpg",
    "Road Trip": "posters/Road_Trip_2000.0.jpg",
    "The Artist": "posters/The_Artist_2011.0.jpg",
    "The Unborn": "posters/The_Unborn_2009.0.jpg",
    "Moonrise Kingdom": "posters/Moonrise_Kingdom_2012.0.jpg",
    "The Young Messiah": "posters/The_Young_Messiah_2016.0.jpg",
    "Pan's Labyrinth": "posters/Pans_Labyrinth_2006.0.jpg",
    "Baby Boy": "posters/Baby_Boy_2001.0.jpg",
    "The Roommate": "posters/The_Roommate_2011.0.jpg",
    "Joe Dirt": "posters/Joe_Dirt_2001.0.jpg",
    "Double Impact": "posters/Double_Impact_1991.0.jpg",
    "Hot Fuzz": "posters/Hot_Fuzz_2007.0.jpg",
    "The Women": "posters/The_Women_2008.0.jpg",
    "Vicky Cristina Barcelona": "posters/Vicky_Cristina_Barcelona_2008.0.jpg",
    "Boys and Girls": "posters/Boys_and_Girls_2000.0.jpg",
    "Jennifer's Body": "posters/Jennifers_Body_2009.0.jpg",
    "Drowning Mona": "posters/Drowning_Mona_2000.0.jpg",
    "My Stepmother is an Alien": "posters/My_Stepmother_is_an_Alien_1988.0.jpg",
    "Philadelphia": "posters/Philadelphia_1993.0.jpg",
    "The Thirteenth Floor": "posters/The_Thirteenth_Floor_1999.0.jpg",
    "Detroit Rock City": "posters/Detroit_Rock_City_1999.0.jpg",
    "Highlander": "posters/Highlander_1986.0.jpg",
    "Things We Lost in the Fire": "posters/Things_We_Lost_in_the_Fire_2007.0.jpg",
    "Steel": "posters/Steel_1997.0.jpg",
    "The Immigrant": "posters/The_Immigrant_2013.0.jpg",
    "Trance": "posters/Trance_2013.0.jpg",
    "Soul Plane": "posters/Soul_Plane_2004.0.jpg",
    "Welcome to the Sticks": "posters/Welcome_to_the_Sticks_2008.0.jpg",
    "Enter the Void": "posters/Enter_the_Void_2009.0.jpg",
    "Hachi: A Dog's Tale": "posters/Hachi__A_Dogs_Tale_2009.0.jpg",
    "The Homesman": "posters/The_Homesman_2014.0.jpg",
    "Slow Burn": "posters/Slow_Burn_2005.0.jpg",
    "Beverly Hills Cop": "posters/Beverly_Hills_Cop_1984.0.jpg",
    "Home Alone": "posters/Home_Alone_1990.0.jpg",
    "Tootsie": "posters/Tootsie_1982.0.jpg",
    "Top Gun": "posters/Top_Gun_1986.0.jpg",
    "Crouching Tiger, Hidden Dragon": "posters/Crouching_Tiger,_Hidden_Dragon_2000.0.jpg",
    "American Beauty": "posters/American_Beauty_1999.0.jpg",
    "The King's Speech": "posters/The_Kings_Speech_2010.0.jpg",
    "Twins": "posters/Twins_1988.0.jpg",
    "The Yellow Handkerchief": "posters/The_Yellow_Handkerchief_2008.0.jpg",
    "The Color Purple": "posters/The_Color_Purple_1985.0.jpg",
    "Tidal Wave": "posters/Tidal_Wave_2009.0.jpg",
    "The Imitation Game": "posters/The_Imitation_Game_2014.0.jpg",
    "Coal Miner's Daughter": "posters/Coal_Miners_Daughter_1980.0.jpg",
    "Diary of a Wimpy Kid": "posters/Diary_of_a_Wimpy_Kid_2010.0.jpg",
    "Mama": "posters/Mama_2013.0.jpg",
    "National Lampoon's Vacation": "posters/National_Lampoons_Vacation_1983.0.jpg",
    "Bad Grandpa": "posters/Bad_Grandpa_2013.0.jpg",
    "The Queen": "posters/The_Queen_2006.0.jpg",
    "Beetlejuice": "posters/Beetlejuice_1988.0.jpg",
    "Why Did I Get Married?": "posters/Why_Did_I_Get_Married__2007.0.jpg",
    "The Woman in Black": "posters/The_Woman_in_Black_2012.0.jpg",
    "When a Stranger Calls": "posters/When_a_Stranger_Calls_2006.0.jpg",
    "Big Fat Liar": "posters/Big_Fat_Liar_2002.0.jpg",
    "The Deer Hunter": "posters/The_Deer_Hunter_1978.0.jpg",
    "Wag the Dog": "posters/Wag_the_Dog_1997.0.jpg",
    "The Lizzie McGuire Movie": "posters/The_Lizzie_McGuire_Movie_2003.0.jpg",
    "Snitch": "posters/Snitch_2013.0.jpg",
    "Krampus": "posters/Krampus_2015.0.jpg",
    "The Faculty": "posters/The_Faculty_1998.0.jpg",
    "Cop Land": "posters/Cop_Land_1997.0.jpg",
    "Not Another Teen Movie": "posters/Not_Another_Teen_Movie_2001.0.jpg",
    "End of Watch": "posters/End_of_Watch_2012.0.jpg",
    "The Skulls": "posters/The_Skulls_2000.0.jpg",
    "The Theory of Everything": "posters/The_Theory_of_Everything_2014.0.jpg",
    "Where the Heart Is": "posters/Where_the_Heart_Is_2000.0.jpg",
    "Lawrence of Arabia": "posters/Lawrence_of_Arabia_1962.0.jpg",
    "Halloween II": "posters/Halloween_II_2009.0.jpg",
    "Wild": "posters/Wild_2014.0.jpg",
    "The Last House on the Left": "posters/The_Last_House_on_the_Left_2009.0.jpg",
    "The Wedding Date": "posters/The_Wedding_Date_2005.0.jpg",
    "Halloween: Resurrection": "posters/Halloween__Resurrection_2002.0.jpg",
    "The Princess Bride": "posters/The_Princess_Bride_1987.0.jpg",
    "The Great Debaters": "posters/The_Great_Debaters_2007.0.jpg",
    "Drive": "posters/Drive_2011.0.jpg",
    "Confessions of a Teenage Drama Queen": "posters/Confessions_of_a_Teenage_Drama_Queen_2004.0.jpg",
    "The Object of My Affection": "posters/The_Object_of_My_Affection_1998.0.jpg",
    "28 Weeks Later": "posters/28_Weeks_Later_2007.0.jpg",
    "When the Game Stands Tall": "posters/When_the_Game_Stands_Tall_2014.0.jpg",
    "Because of Winn-Dixie": "posters/Because_of_Winn-Dixie_2005.0.jpg",
    "Love & Basketball": "posters/Love_&_Basketball_2000.0.jpg",
    "All About Steve": "posters/All_About_Steve_2009.0.jpg",
    "The Craft": "posters/The_Craft_1996.0.jpg",
    "Match Point": "posters/Match_Point_2005.0.jpg",
    "The Remains of the Day": "posters/The_Remains_of_the_Day_1993.0.jpg",
    "Boogie Nights": "posters/Boogie_Nights_1997.0.jpg",
    "Flicka": "posters/Flicka_2006.0.jpg",
    "Urban Legends: Final Cut": "posters/Urban_Legends__Final_Cut_2000.0.jpg",
    "The Marine": "posters/The_Marine_2006.0.jpg",
    "Keanu": "posters/Keanu_2016.0.jpg",
    "Country Strong": "posters/Country_Strong_2010.0.jpg",
    "Disturbing Behavior": "posters/Disturbing_Behavior_1998.0.jpg",
    "The Place Beyond the Pines": "posters/The_Place_Beyond_the_Pines_2013.0.jpg",
    "The November Man": "posters/The_November_Man_2014.0.jpg",
    "The Hurt Locker": "posters/The_Hurt_Locker_2008.0.jpg",
    "Firestarter": "posters/Firestarter_1984.0.jpg",
    "Killing Them Softly": "posters/Killing_Them_Softly_2012.0.jpg",
    "A Most Wanted Man": "posters/A_Most_Wanted_Man_2014.0.jpg",
    "U2 3D": "posters/manual/U2 3D.jpg",
    "Highlander: Endgame": "posters/Highlander__Endgame_2000.0.jpg",
    "One Day": "posters/One_Day_2011.0.jpg",
    "Whip It": "posters/Whip_It_2009.0.jpg",
    "Knockaround Guys": "posters/Knockaround_Guys_2001.0.jpg",
    "The Man with the Iron Fists": "posters/The_Man_with_the_Iron_Fists_2012.0.jpg",
    "Home Fries": "posters/Home_Fries_1998.0.jpg",
    "Raise Your Voice": "posters/Raise_Your_Voice_2004.0.jpg",
    "The Big Lebowski": "posters/The_Big_Lebowski_1998.0.jpg",
    "Black Snake Moan": "posters/Black_Snake_Moan_2006.0.jpg",
    "Dark Blue": "posters/Dark_Blue_2002.0.jpg",
    "A Mighty Heart": "posters/A_Mighty_Heart_2007.0.jpg",
    "Whatever It Takes": "posters/Whatever_It_Takes_2000.0.jpg",
    "Boat Trip": "posters/Boat_Trip_2002.0.jpg",
    "In Bruges": "posters/In_Bruges_2008.0.jpg",
    "The Rocker": "posters/The_Rocker_2008.0.jpg",
    "Post Grad": "posters/Post_Grad_2009.0.jpg",
    "Promised Land": "posters/Promised_Land_2012.0.jpg",
    "Whatever Works": "posters/Whatever_Works_2009.0.jpg",
    "The In Crowd": "posters/The_In_Crowd_2000.0.jpg",
    "The Three Burials of Melquiades Estrada": "posters/The_Three_Burials_of_Melquiades_Estrada_2005.0.jpg",
    "Kiss Kiss Bang Bang": "posters/Kiss_Kiss_Bang_Bang_2005.0.jpg",
    "Idle Hands": "posters/Idle_Hands_1999.0.jpg",
    "Mulholland Drive": "posters/Mulholland_Drive_2001.0.jpg",
    "Never Let Me Go": "posters/Never_Let_Me_Go_2010.0.jpg",
    "Transsiberian": "posters/Transsiberian_2008.0.jpg",
    "Funny Games": "posters/Funny_Games_2007.0.jpg",
    "Metropolis": "posters/Metropolis_1927.0.jpg",
    "District B13": "posters/District_B13_2004.0.jpg",
    "Things to Do in Denver When You're Dead": "posters/Things_to_Do_in_Denver_When_Youre_Dead_1995.0.jpg",
    "The Assassin": "posters/The_Assassin_2015.0.jpg",
    "Ong Bak 2": "posters/Ong_Bak_2_2008.0.jpg",
    "Centurion": "posters/Centurion_2010.0.jpg",
    "The Midnight Meat Train": "posters/The_Midnight_Meat_Train_2008.0.jpg",
    "Khumba": "posters/Khumba_2013.0.jpg",
    "Groundhog Day": "posters/Groundhog_Day_1993.0.jpg",
    "Magic Mike XXL": "posters/Magic_Mike_XXL_2015.0.jpg",
    "Romeo + Juliet": "posters/Romeo_+_Juliet_1996.0.jpg",
    "Sarah's Key": "posters/Sarahs_Key_2010.0.jpg",
    "Unforgiven": "posters/Unforgiven_1992.0.jpg",
    "Manderlay": "posters/Manderlay_2005.0.jpg",
    "Slumdog Millionaire": "posters/Slumdog_Millionaire_2008.0.jpg",
    "Fatal Attraction": "posters/Fatal_Attraction_1987.0.jpg",
    "Pretty Woman": "posters/Pretty_Woman_1990.0.jpg",
    "Born on the Fourth of July": "posters/Born_on_the_Fourth_of_July_1989.0.jpg",
    "Cool Runnings": "posters/Cool_Runnings_1993.0.jpg",
    "My Bloody Valentine": "posters/My_Bloody_Valentine_2009.0.jpg",
    "Stomp the Yard": "posters/Stomp_the_Yard_2007.0.jpg",
    "The Spy Who Loved Me": "posters/The_Spy_Who_Loved_Me_1977.0.jpg",
    "Urban Legend": "posters/Urban_Legend_1998.0.jpg",
    "White Fang": "posters/White_Fang_1991.0.jpg",
    "The Iron Lady": "posters/The_Iron_Lady_2011.0.jpg",
    "Poetic Justice": "posters/Poetic_Justice_1993.0.jpg",
    "All About the Benjamins": "posters/All_About_the_Benjamins_2002.0.jpg",
    "Vampire in Brooklyn": "posters/Vampire_in_Brooklyn_1995.0.jpg",
    "Exorcist II: The Heretic": "posters/Exorcist_II__The_Heretic_1977.0.jpg",
    "A Perfect Getaway": "posters/A_Perfect_Getaway_2009.0.jpg",
    "Our Family Wedding": "posters/Our_Family_Wedding_2010.0.jpg",
    "Tea with Mussolini": "posters/Tea_with_Mussolini_1999.0.jpg",
    "I Think I Love My Wife": "posters/I_Think_I_Love_My_Wife_2007.0.jpg",
    "Jason X": "posters/Jason_X_2001.0.jpg",
    "Head Over Heels": "posters/Head_Over_Heels_2001.0.jpg",
    "Fun Size": "posters/Fun_Size_2012.0.jpg",
    "The Diving Bell and the Butterfly": "posters/The_Diving_Bell_and_the_Butterfly_2007.0.jpg",
    "Little Children": "posters/Little_Children_2006.0.jpg",
    "Gossip": "posters/Gossip_2000.0.jpg",
    "Jefferson in Paris": "posters/Jefferson_in_Paris_1995.0.jpg",
    "Flipped": "posters/Flipped_2010.0.jpg",
    "Brokeback Mountain": "posters/Brokeback_Mountain_2005.0.jpg",
    "Far from Heaven": "posters/Far_from_Heaven_2002.0.jpg",
    "Hot Tub Time Machine 2": "posters/Hot_Tub_Time_Machine_2_2015.0.jpg",
    "Quills": "posters/Quills_2000.0.jpg",
    "Seven Psychopaths": "posters/Seven_Psychopaths_2012.0.jpg",
    "Downfall": "posters/Downfall_2004.0.jpg",
    "The Sea Inside": "posters/The_Sea_Inside_2004.0.jpg",
    "Under the Skin": "posters/Under_the_Skin_2014.0.jpg",
    "Good Morning, Vietnam": "posters/Good_Morning,_Vietnam_1987.0.jpg",
    "The Last Godfather": "posters/The_Last_Godfather_2010.0.jpg",
    "Justin Bieber: Never Say Never": "posters/Justin_Bieber__Never_Say_Never_2011.0.jpg",
    "Black Swan": "posters/Black_Swan_2010.0.jpg",
    "The Godfather: Part II": "posters/The_Godfather__Part_II_1974.0.jpg",
    "Save the Last Dance": "posters/Save_the_Last_Dance_2001.0.jpg",
    "A Nightmare on Elm Street 4: The Dream Master": "posters/A_Nightmare_on_Elm_Street_4__The_Dream_Master_1988.0.jpg",
    "Miracles from Heaven": "posters/Miracles_from_Heaven_2016.0.jpg",
    "Dude, Where’s My Car?": "posters/Dude,_Where’s_My_Car__2000.0.jpg",
    "Young Guns": "posters/Young_Guns_1988.0.jpg",
    "St. Vincent": "posters/St._Vincent_2014.0.jpg",
    "About Last Night": "posters/About_Last_Night_2014.0.jpg",
    "10 Things I Hate About You": "posters/10_Things_I_Hate_About_You_1999.0.jpg",
    "The Shallows": "posters/The_Shallows_2016.0.jpg",
    "The Butterfly Effect": "posters/The_Butterfly_Effect_2004.0.jpg",
    "Baby Geniuses": "posters/Baby_Geniuses_1999.0.jpg",
    "The Big Hit": "posters/The_Big_Hit_1998.0.jpg",
    "Child's Play 2": "posters/Childs_Play_2_1990.0.jpg",
    "No Good Deed": "posters/No_Good_Deed_2014.0.jpg",
    "The Mist": "posters/The_Mist_2007.0.jpg",
    "Ex Machina": "posters/Ex_Machina_2015.0.jpg",
    "Being John Malkovich": "posters/Being_John_Malkovich_1999.0.jpg",
    "Earth to Echo": "posters/Earth_to_Echo_2014.0.jpg",
    "Crazy/Beautiful": "posters/Crazy_Beautiful_2001.0.jpg",
    "Letters from Iwo Jima": "posters/Letters_from_Iwo_Jima_2006.0.jpg",
    "The Astronaut Farmer": "posters/The_Astronaut_Farmer_2006.0.jpg",
    "Woo": "posters/Woo_1998.0.jpg",
    "Room": "posters/Room_2015.0.jpg",
    "Serial Mom": "posters/Serial_Mom_1994.0.jpg",
    "Dick": "posters/Dick_1999.0.jpg",
    "54": "posters/54_1998.0.jpg",
    "21 & Over": "posters/21_&_Over_2013.0.jpg",
    "Paris, je t'aime": "posters/Paris,_je_taime_2006.0.jpg",
    "Admission": "posters/Admission_2013.0.jpg",
    "Chloe": "posters/Chloe_2009.0.jpg",
    "Faithful": "posters/Faithful_1996.0.jpg",
    "Find Me Guilty": "posters/Find_Me_Guilty_2006.0.jpg",
    "The Perks of Being a Wallflower": "posters/The_Perks_of_Being_a_Wallflower_2012.0.jpg",
    "Excessive Force": "posters/Excessive_Force_1993.0.jpg",
    "Infamous": "posters/Infamous_2006.0.jpg",
    "The Vatican Tapes": "posters/The_Vatican_Tapes_2015.0.jpg",
    "Attack the Block": "posters/Attack_the_Block_2011.0.jpg",
    "In the Land of Blood and Honey": "posters/In_the_Land_of_Blood_and_Honey_2011.0.jpg",
    "The Call": "posters/The_Call_2013.0.jpg",
    "I Love You Phillip Morris": "posters/I_Love_You_Phillip_Morris_2009.0.jpg",
    "Quest for Fire": "posters/Quest_for_Fire_1981.0.jpg",
    "Antwone Fisher": "posters/Antwone_Fisher_2002.0.jpg",
    "True Romance": "posters/True_Romance_1993.0.jpg",
    "Glengarry Glen Ross": "posters/Glengarry_Glen_Ross_1992.0.jpg",
    "Sorority Row": "posters/Sorority_Row_2009.0.jpg",
    "Lars and the Real Girl": "posters/Lars_and_the_Real_Girl_2007.0.jpg",
    "The Boy in the Striped Pyjamas": "posters/The_Boy_in_the_Striped_Pyjamas_2008.0.jpg",
    "Dancer in the Dark": "posters/Dancer_in_the_Dark_2000.0.jpg",
    "The Funeral": "posters/The_Funeral_1996.0.jpg",
    "Solitary Man": "posters/Solitary_Man_2009.0.jpg",
    "Machete": "posters/Machete_2010.0.jpg",
    "Casino Jack": "posters/Casino_Jack_2010.0.jpg",
    "The Land Before Time": "posters/The_Land_Before_Time_1988.0.jpg",
    "The Perfect Game": "posters/The_Perfect_Game_2010.0.jpg",
    "The Exorcist": "posters/The_Exorcist_1973.0.jpg",
    "Jaws": "posters/Jaws_1975.0.jpg",
    "American Pie": "posters/American_Pie_1999.0.jpg",
    "Ernest & Celestine": "posters/Ernest_&_Celestine_2012.0.jpg",
    "The Golden Child": "posters/The_Golden_Child_1986.0.jpg",
    "Think Like a Man": "posters/Think_Like_a_Man_2012.0.jpg",
    "Barbershop": "posters/Barbershop_2002.0.jpg",
    "Star Trek II: The Wrath of Khan": "posters/Star_Trek_II__The_Wrath_of_Khan_1982.0.jpg",
    "Ace Ventura: Pet Detective": "posters/Ace_Ventura__Pet_Detective_1994.0.jpg",
    "WarGames": "posters/WarGames_1983.0.jpg",
    "Witness": "posters/Witness_1985.0.jpg",
    "Act of Valor": "posters/Act_of_Valor_2012.0.jpg",
    "Step Up": "posters/Step_Up_2006.0.jpg",
    "Jackie Brown": "posters/Jackie_Brown_1997.0.jpg",
    "Harold & Kumar Escape from Guantanamo Bay": "posters/Harold_&_Kumar_Escape_from_Guantanamo_Bay_2008.0.jpg",
    "Chronicle": "posters/Chronicle_2012.0.jpg",
    "Yentl": "posters/Yentl_1983.0.jpg",
    "Time Bandits": "posters/Time_Bandits_1981.0.jpg",
    "Crossroads": "posters/Crossroads_2002.0.jpg",
    "Project X": "posters/Project_X_2012.0.jpg",
    "Patton": "posters/Patton_1970.0.jpg",
    "One Hour Photo": "posters/One_Hour_Photo_2002.0.jpg",
    "Quarantine": "posters/Quarantine_2008.0.jpg",
    "The Eye": "posters/The_Eye_2008.0.jpg",
    "Johnson Family Vacation": "posters/Johnson_Family_Vacation_2004.0.jpg",
    "How High": "posters/How_High_2001.0.jpg",
    "Frida": "posters/Frida_2002.0.jpg",
    "Katy Perry: Part of Me": "posters/Katy_Perry__Part_of_Me_2012.0.jpg",
    "The Fault in Our Stars": "posters/The_Fault_in_Our_Stars_2014.0.jpg",
    "Rounders": "posters/Rounders_1998.0.jpg",
    "Prophecy": "posters/Prophecy_1979.0.jpg",
    "Stir of Echoes": "posters/Stir_of_Echoes_1999.0.jpg",
    "Philomena": "posters/Philomena_2013.0.jpg",
    "Aquamarine": "posters/Aquamarine_2006.0.jpg",
    "Paper Towns": "posters/Paper_Towns_2015.0.jpg",
    "Nebraska": "posters/Nebraska_2013.0.jpg",
    "Max Keeble's Big Move": "posters/Max_Keebles_Big_Move_2001.0.jpg",
    "Young Adult": "posters/Young_Adult_2011.0.jpg",
    "Crank": "posters/Crank_2006.0.jpg",
    "Living Out Loud": "posters/Living_Out_Loud_1998.0.jpg",
    "Das Boot": "posters/Das_Boot_1981.0.jpg",
    "Arbitrage": "posters/Arbitrage_2012.0.jpg",
    "Project Almanac": "posters/Project_Almanac_2015.0.jpg",
    "Fortress": "posters/Fortress_1992.0.jpg",
    "For Your Consideration": "posters/For_Your_Consideration_2006.0.jpg",
    "Running with Scissors": "posters/Running_with_Scissors_2006.0.jpg",
    "From Justin to Kelly": "posters/From_Justin_to_Kelly_2003.0.jpg",
    "Girl 6": "posters/Girl_6_1996.0.jpg",
    "Two Lovers": "posters/Two_Lovers_2008.0.jpg",
    "The Great Beauty": "posters/The_Great_Beauty_2013.0.jpg",
    "Stoker": "posters/Stoker_2013.0.jpg",
    "2046": "posters/2046_2004.0.jpg",
    "Ondine": "posters/Ondine_2009.0.jpg",
    "Brother": "posters/Brother_2000.0.jpg",
    "City of Life and Death": "posters/City_of_Life_and_Death_2009.0.jpg",
    "Legend of a Rabbit": "posters/Legend_of_a_Rabbit_2011.0.jpg",
    "Space Battleship Yamato": "posters/Space_Battleship_Yamato_2010.0.jpg",
    "Heaven is for Real": "posters/Heaven_is_for_Real_2014.0.jpg",
    "Snatch": "posters/Snatch_2000.0.jpg",
    "Pet Sematary": "posters/Pet_Sematary_1989.0.jpg",
    "Gremlins": "posters/Gremlins_1984.0.jpg",
    "Star Wars": "posters/Star_Wars_1977.0.jpg",
    "Dirty Grandpa": "posters/Dirty_Grandpa_2016.0.jpg",
    "Doctor Zhivago": "posters/Doctor_Zhivago_1965.0.jpg",
    "The Fighter": "posters/The_Fighter_2010.0.jpg",
    "Jackass Number Two": "posters/Jackass_Number_Two_2006.0.jpg",
    "My Cousin Vinny": "posters/My_Cousin_Vinny_1992.0.jpg",
    "If I Stay": "posters/If_I_Stay_2014.0.jpg",
    "Major League": "posters/Major_League_1989.0.jpg",
    "Phone Booth": "posters/Phone_Booth_2002.0.jpg",
    "A Walk to Remember": "posters/A_Walk_to_Remember_2002.0.jpg",
    "Dead Man Walking": "posters/Dead_Man_Walking_1995.0.jpg",
    "Cruel Intentions": "posters/Cruel_Intentions_1999.0.jpg",
    "Saw VI": "posters/Saw_VI_2009.0.jpg",
    "History of the World: Part I": "posters/History_of_the_World__Part_I_1981.0.jpg",
    "The Secret Life of Bees": "posters/The_Secret_Life_of_Bees_2008.0.jpg",
    "Corky Romano": "posters/Corky_Romano_2001.0.jpg",
    "Raising Cain": "posters/Raising_Cain_1992.0.jpg",
    "Invaders from Mars": "posters/Invaders_from_Mars_1986.0.jpg",
    "Brooklyn": "posters/Brooklyn_2015.0.jpg",
    "Barry Lyndon": "posters/Barry_Lyndon_1975.0.jpg",
    "Out Cold": "posters/Out_Cold_2001.0.jpg",
    "The Ladies Man": "posters/The_Ladies_Man_2000.0.jpg",
    "Quartet": "posters/Quartet_2012.0.jpg",
    "Tomcats": "posters/Tomcats_2001.0.jpg",
    "Frailty": "posters/Frailty_2001.0.jpg",
    "Woman in Gold": "posters/Woman_in_Gold_2015.0.jpg",
    "Slackers": "posters/Slackers_2002.0.jpg",
    "What's Eating Gilbert Grape": "posters/Whats_Eating_Gilbert_Grape_1993.0.jpg",
    "The Visual Bible: The Gospel of John": "posters/The_Visual_Bible__The_Gospel_of_John_2003.0.jpg",
    "The Perez Family": "posters/The_Perez_Family_1995.0.jpg",
    "Inside Llewyn Davis": "posters/Inside_Llewyn_Davis_2013.0.jpg",
    "Return to the Blue Lagoon": "posters/Return_to_the_Blue_Lagoon_1991.0.jpg",
    "The Molly Maguires": "posters/The_Molly_Maguires_1970.0.jpg",
    "Saw V": "posters/Saw_V_2008.0.jpg",
    "Kabhi Alvida Naa Kehna": "posters/Kabhi_Alvida_Naa_Kehna_2006.0.jpg",
    "An Ideal Husband": "posters/An_Ideal_Husband_1999.0.jpg",
    "2001: A Space Odyssey": "posters/2001__A_Space_Odyssey_1968.0.jpg",
    "E.T. the Extra-Terrestrial": "posters/E.T._the_Extra-Terrestrial_1982.0.jpg",
    "In the Land of Women": "posters/In_the_Land_of_Women_2007.0.jpg",
    "There Goes My Baby": "posters/There_Goes_My_Baby_1994.0.jpg",
    "For Greater Glory - The True Story of Cristiada": "posters/For_Greater_Glory_-_The_True_Story_of_Cristiada_2012.0.jpg",
    "Good Will Hunting": "posters/Good_Will_Hunting_1997.0.jpg",
    "Saw III": "posters/Saw_III_2006.0.jpg",
    "Stripes": "posters/Stripes_1981.0.jpg",
    "Bring It On": "posters/Bring_It_On_2000.0.jpg",
    "The Purge: Election Year": "posters/The_Purge__Election_Year_2016.0.jpg",
    "She's All That": "posters/Shes_All_That_1999.0.jpg",
    "Saw IV": "posters/Saw_IV_2007.0.jpg",
    "White Noise": "posters/White_Noise_2005.0.jpg",
    "Madea's Family Reunion": "posters/Madeas_Family_Reunion_2006.0.jpg",
    "The Color of Money": "posters/The_Color_of_Money_1986.0.jpg",
    "The Longest Day": "posters/The_Longest_Day_1962.0.jpg",
    "The Mighty Ducks": "posters/The_Mighty_Ducks_1992.0.jpg",
    "The Grudge": "posters/The_Grudge_2004.0.jpg",
    "Happy Gilmore": "posters/Happy_Gilmore_1996.0.jpg",
    "Jeepers Creepers": "posters/Jeepers_Creepers_2001.0.jpg",
    "Bill & Ted's Excellent Adventure": "posters/Bill_&_Teds_Excellent_Adventure_1989.0.jpg",
    "Oliver!": "posters/Oliver!_1968.0.jpg",
    "The Best Exotic Marigold Hotel": "posters/The_Best_Exotic_Marigold_Hotel_2011.0.jpg",
    "Recess: School's Out": "posters/Recess__Schools_Out_2001.0.jpg",
    "Mad Max Beyond Thunderdome": "posters/Mad_Max_Beyond_Thunderdome_1985.0.jpg",
    "Commando": "posters/Commando_1985.0.jpg",
    "The Boy": "posters/The_Boy_2016.0.jpg",
    "Devil": "posters/Devil_2010.0.jpg",
    "Friday After Next": "posters/Friday_After_Next_2002.0.jpg",
    "Insidious: Chapter 3": "posters/Insidious__Chapter_3_2015.0.jpg",
    "The Last Dragon": "posters/The_Last_Dragon_1985.0.jpg",
    "The Lawnmower Man": "posters/The_Lawnmower_Man_1992.0.jpg",
    "Nick and Norah's Infinite Playlist": "posters/Nick_and_Norahs_Infinite_Playlist_2008.0.jpg",
    "Dogma": "posters/Dogma_1999.0.jpg",
    "Twilight Zone: The Movie": "posters/Twilight_Zone__The_Movie_1983.0.jpg",
    "Road House": "posters/Road_House_1989.0.jpg",
    "A Low Down Dirty Shame": "posters/A_Low_Down_Dirty_Shame_1994.0.jpg",
    "Swimfan": "posters/Swimfan_2002.0.jpg",
    "Employee of the Month": "posters/Employee_of_the_Month_2006.0.jpg",
    "Can't Hardly Wait": "posters/Cant_Hardly_Wait_1998.0.jpg",
    "The Outsiders": "posters/The_Outsiders_1983.0.jpg",
    "Pete's Dragon": "posters/Petes_Dragon_2016.0.jpg",
    "The Dead Zone": "posters/The_Dead_Zone_1983.0.jpg",
    "Sinister 2": "posters/Sinister_2_2015.0.jpg",
    "Sparkle": "posters/Sparkle_2012.0.jpg",
    "The Fourth Kind": "posters/The_Fourth_Kind_2009.0.jpg",
    "Rushmore": "posters/Rushmore_1998.0.jpg",
    "Skyline": "posters/Skyline_2010.0.jpg",
    "The Second Best Exotic Marigold Hotel": "posters/The_Second_Best_Exotic_Marigold_Hotel_2015.0.jpg",
    "Mo' Better Blues": "posters/Mo_Better_Blues_1990.0.jpg",
    "Tremors": "posters/Tremors_1990.0.jpg",
    "Wrong Turn": "posters/Wrong_Turn_2003.0.jpg",
    "The Long Riders": "posters/The_Long_Riders_1980.0.jpg",
    "The Corruptor": "posters/The_Corruptor_1999.0.jpg",
    "Mud": "posters/Mud_2013.0.jpg",
    "Reno 911!: Miami": "posters/Reno_911!__Miami_2007.0.jpg",
    "My Week with Marilyn": "posters/My_Week_with_Marilyn_2011.0.jpg",
    "The Matador": "posters/The_Matador_2005.0.jpg",
    "The Gift": "posters/The_Gift_2015.0.jpg",
    "Office Space": "posters/Office_Space_1999.0.jpg",
    "Drop Dead Gorgeous": "posters/Drop_Dead_Gorgeous_1999.0.jpg",
    "Big Eyes": "posters/Big_Eyes_2014.0.jpg",
    "Very Bad Things": "posters/Very_Bad_Things_1998.0.jpg",
    "Body Double": "posters/Body_Double_1984.0.jpg",
    "MacGruber": "posters/MacGruber_2010.0.jpg",
    "Movie 43": "posters/Movie_43_2013.0.jpg",
    "Seeking a Friend for the End of the World": "posters/Seeking_a_Friend_for_the_End_of_the_World_2012.0.jpg",
    "American History X": "posters/American_History_X_1998.0.jpg",
    "The Red Violin": "posters/The_Red_Violin_1998.0.jpg",
    "Bad Words": "posters/Bad_Words_2013.0.jpg",
    "Run, Fatboy, Run": "posters/Run,_Fatboy,_Run_2007.0.jpg",
    "Heartbeeps": "posters/Heartbeeps_1981.0.jpg",
    "Black or White": "posters/Black_or_White_2014.0.jpg",
    "Rescue Dawn": "posters/Rescue_Dawn_2006.0.jpg",
    "Danny Collins": "posters/Danny_Collins_2015.0.jpg",
    "Jeff, Who Lives at Home": "posters/Jeff,_Who_Lives_at_Home_2011.0.jpg",
    "Romeo Is Bleeding": "posters/Romeo_Is_Bleeding_1993.0.jpg",
    "The Limey": "posters/The_Limey_1999.0.jpg",
    "Crash": "posters/manual/Crash.jpg",
    "The House of Mirth": "posters/The_House_of_Mirth_2000.0.jpg",
    "The Forest": "posters/The_Forest_2016.0.jpg",
    "Sphinx": "posters/Sphinx_1981.0.jpg",
    "While We're Young": "posters/While_Were_Young_2015.0.jpg",
    "A Better Life": "posters/A_Better_Life_2011.0.jpg",
    "Gun Shy": "posters/Gun_Shy_2000.0.jpg",
    "The Iceman": "posters/The_Iceman_2012.0.jpg",
    "Killer Joe": "posters/Killer_Joe_2011.0.jpg",
    "The Joneses": "posters/The_Joneses_2009.0.jpg",
    "My Blueberry Nights": "posters/My_Blueberry_Nights_2007.0.jpg",
    "Swept Away": "posters/Swept_Away_2002.0.jpg",
    "War, Inc.": "posters/War,_Inc._2008.0.jpg",
    "Coriolanus": "posters/Coriolanus_2011.0.jpg",
    "World's Greatest Dad": "posters/Worlds_Greatest_Dad_2009.0.jpg",
    "Adventureland": "posters/Adventureland_2009.0.jpg",
    "The Lost City": "posters/The_Lost_City_2005.0.jpg",
    "Next Friday": "posters/Next_Friday_2000.0.jpg",
    "You Only Live Twice": "posters/You_Only_Live_Twice_1967.0.jpg",
    "Amour": "posters/Amour_2012.0.jpg",
    "Poltergeist III": "posters/Poltergeist_III_1988.0.jpg",
    "It's a Mad, Mad, Mad, Mad World": "posters/Its_a_Mad,_Mad,_Mad,_Mad_World_1963.0.jpg",
    "Volver": "posters/Volver_2006.0.jpg",
    "Melancholia": "posters/Melancholia_2011.0.jpg",
    "Alien": "posters/Alien_1979.0.jpg",
    "The Runaways": "posters/The_Runaways_2010.0.jpg",
    "Fiddler on the Roof": "posters/Fiddler_on_the_Roof_1971.0.jpg",
    "Thunderball": "posters/Thunderball_1965.0.jpg",
    "Loose Cannons": "posters/Loose_Cannons_2010.0.jpg",
    "Set It Off": "posters/Set_It_Off_1996.0.jpg",
    "The Best Man": "posters/The_Best_Man_1999.0.jpg",
    "Child's Play": "posters/Childs_Play_1988.0.jpg",
    "Sicko": "posters/Sicko_2007.0.jpg",
    "The Purge: Anarchy": "posters/The_Purge__Anarchy_2014.0.jpg",
    "Harold & Kumar Go to White Castle": "posters/Harold_&_Kumar_Go_to_White_Castle_2004.0.jpg",
    "Boiler Room": "posters/Boiler_Room_2000.0.jpg",
    "Trading Places": "posters/Trading_Places_1983.0.jpg",
    "Black Christmas": "posters/Black_Christmas_2006.0.jpg",
    "The Way of the Gun": "posters/The_Way_of_the_Gun_2000.0.jpg",
    "Igby Goes Down": "posters/Igby_Goes_Down_2002.0.jpg",
    "PCU": "posters/PCU_1994.0.jpg",
    "Gracie": "posters/Gracie_2007.0.jpg",
    "Glee: The Concert Movie": "posters/Glee__The_Concert_Movie_2011.0.jpg",
    "Barbecue": "posters/Barbecue_2014.0.jpg",
    "Princess Kaiulani": "posters/Princess_Kaiulani_2010.0.jpg",
    "Opal Dream": "posters/Opal_Dream_2006.0.jpg",
    "Undiscovered": "posters/Undiscovered_2005.0.jpg",
    "Crocodile Dundee": "posters/Crocodile_Dundee_1986.0.jpg",
    "Awake": "posters/Awake_2007.0.jpg",
    "The Lost Boys": "posters/The_Lost_Boys_1987.0.jpg",
    "Crazy Heart": "posters/Crazy_Heart_2009.0.jpg",
    "The Rose": "posters/The_Rose_1979.0.jpg",
    "Baggage Claim": "posters/Baggage_Claim_2013.0.jpg",
    "Barbarella": "posters/Barbarella_1968.0.jpg",
    "The Namesake": "posters/The_Namesake_2006.0.jpg",
    "The DUFF": "posters/The_DUFF_2015.0.jpg",
    "Glitter": "posters/Glitter_2001.0.jpg",
    "Bright Star": "posters/Bright_Star_2009.0.jpg",
    "My Name Is Khan": "posters/My_Name_Is_Khan_2010.0.jpg",
    "All Is Lost": "posters/All_Is_Lost_2013.0.jpg",
    "Limbo": "posters/Limbo_1999.0.jpg",
    "The Wind That Shakes the Barley": "posters/The_Wind_That_Shakes_the_Barley_2006.0.jpg",
    "Yeh Jawaani Hai Deewani": "posters/Yeh_Jawaani_Hai_Deewani_2013.0.jpg",
    "Quo Vadis": "posters/Quo_Vadis_1951.0.jpg",
    "Pulp Fiction": "posters/Pulp_Fiction_1994.0.jpg",
    "Nightcrawler": "posters/Nightcrawler_2014.0.jpg",
    "Club Dread": "posters/Club_Dread_2004.0.jpg",
    "The Sound of Music": "posters/The_Sound_of_Music_1965.0.jpg",
    "Splash": "posters/Splash_1984.0.jpg",
    "Little Miss Sunshine": "posters/Little_Miss_Sunshine_2006.0.jpg",
    "Stand by Me": "posters/Stand_by_Me_1986.0.jpg",
    "28 Days Later": "posters/28_Days_Later_2002.0.jpg",
    "Escape from Alcatraz": "posters/Escape_from_Alcatraz_1979.0.jpg",
    "Brown Sugar": "posters/Brown_Sugar_2002.0.jpg",
    "50/50": "posters/50_50_2011.0.jpg",
    "That Awkward Moment": "posters/That_Awkward_Moment_2014.0.jpg",
    "On Her Majesty's Secret Service": "posters/On_Her_Majestys_Secret_Service_1969.0.jpg",
    "New Nightmare": "posters/New_Nightmare_1994.0.jpg",
    "Drive Me Crazy": "posters/Drive_Me_Crazy_1999.0.jpg",
    "Akeelah and the Bee": "posters/Akeelah_and_the_Bee_2006.0.jpg",
    "Half Baked": "posters/Half_Baked_1998.0.jpg",
    "New in Town": "posters/New_in_Town_2009.0.jpg",
    "American Psycho": "posters/American_Psycho_2000.0.jpg",
    "The Good Girl": "posters/The_Good_Girl_2002.0.jpg",
    "Bon Cop Bad Cop": "posters/Bon_Cop_Bad_Cop_2006.0.jpg",
    "The Boondock Saints II: All Saints Day": "posters/The_Boondock_Saints_II__All_Saints_Day_2009.0.jpg",
    "Easy A": "posters/Easy_A_2010.0.jpg",
    "Shadow of the Vampire": "posters/Shadow_of_the_Vampire_2000.0.jpg",
    "Prom": "posters/Prom_2011.0.jpg",
    "Anomalisa": "posters/Anomalisa_2015.0.jpg",
    "Another Year": "posters/Another_Year_2010.0.jpg",
    "Showdown in Little Tokyo": "posters/Showdown_in_Little_Tokyo_1991.0.jpg",
    "It's Kind of a Funny Story": "posters/Its_Kind_of_a_Funny_Story_2010.0.jpg",
    "Prefontaine": "posters/Prefontaine_1997.0.jpg",
    "Begin Again": "posters/Begin_Again_2013.0.jpg",
    "Down in the Valley": "posters/Down_in_the_Valley_2005.0.jpg",
    "Brooklyn Rules": "posters/Brooklyn_Rules_2007.0.jpg",
    "Fido": "posters/Fido_2006.0.jpg",
    "Wild Target": "posters/Wild_Target_2010.0.jpg",
    "10th & Wolf": "posters/10th_&_Wolf_2006.0.jpg",
    "Akira": "posters/Akira_1988.0.jpg",
    "The Death and Life of Bobby Z": "posters/The_Death_and_Life_of_Bobby_Z_2007.0.jpg",
    "The Rocket: The Legend of Rocket Richard": "posters/The_Rocket__The_Legend_of_Rocket_Richard_2005.0.jpg",
    "Swimming Pool": "posters/Swimming_Pool_2003.0.jpg",
    "Driving Miss Daisy": "posters/Driving_Miss_Daisy_1989.0.jpg",
    "Rumble in the Bronx": "posters/Rumble_in_the_Bronx_1995.0.jpg",
    "Thank You for Smoking": "posters/Thank_You_for_Smoking_2005.0.jpg",
    "Hostel: Part II": "posters/Hostel__Part_II_2007.0.jpg",
    "An Education": "posters/An_Education_2009.0.jpg",
    "Shopgirl": "posters/Shopgirl_2005.0.jpg",
    "Narc": "posters/Narc_2002.0.jpg",
    "Men with Brooms": "posters/Men_with_Brooms_2002.0.jpg",
    "The Work and the Glory": "posters/The_Work_and_the_Glory_2004.0.jpg",
    "Extract": "posters/Extract_2009.0.jpg",
    "Albert Nobbs": "posters/Albert_Nobbs_2011.0.jpg",
    "The Wave": "posters/The_Wave_2008.0.jpg",
    "The Neon Demon": "posters/The_Neon_Demon_2016.0.jpg",
    "Harry Brown": "posters/Harry_Brown_2009.0.jpg",
    "Juno": "posters/Juno_2007.0.jpg",
    "Diamonds Are Forever": "posters/Diamonds_Are_Forever_1971.0.jpg",
    "The Godfather": "posters/The_Godfather_1972.0.jpg",
    "Flashdance": "posters/Flashdance_1983.0.jpg",
    "(500) Days of Summer": "posters/(500)_Days_of_Summer_2009.0.jpg",
    "The Piano": "posters/The_Piano_1993.0.jpg",
    "Magic Mike": "posters/Magic_Mike_2012.0.jpg",
    "Live and Let Die": "posters/Live_and_Let_Die_1973.0.jpg",
    "Jumping the Broom": "posters/Jumping_the_Broom_2011.0.jpg",
    "Good Night, and Good Luck.": "posters/Good_Night,_and_Good_Luck._2005.0.jpg",
    "Capote": "posters/Capote_2005.0.jpg",
    "Desperado": "posters/Desperado_1995.0.jpg",
    "Logan's Run": "posters/Logans_Run_1976.0.jpg",
    "The Man with the Golden Gun": "posters/The_Man_with_the_Golden_Gun_1974.0.jpg",
    "Action Jackson": "posters/Action_Jackson_1988.0.jpg",
    "Devil's Due": "posters/Devils_Due_2014.0.jpg",
    "Flirting with Disaster": "posters/Flirting_with_Disaster_1996.0.jpg",
    "Dope": "posters/Dope_2015.0.jpg",
    "In Too Deep": "posters/In_Too_Deep_1999.0.jpg",
    "House of 1000 Corpses": "posters/House_of_1000_Corpses_2003.0.jpg",
    "A Serious Man": "posters/A_Serious_Man_2009.0.jpg",
    "Beyond the Lights": "posters/Beyond_the_Lights_2014.0.jpg",
    "The Last Temptation of Christ": "posters/The_Last_Temptation_of_Christ_1988.0.jpg",
    "Outside Providence": "posters/Outside_Providence_1999.0.jpg",
    "The Other Side of Heaven": "posters/The_Other_Side_of_Heaven_2001.0.jpg",
    "Veer-Zaara": "posters/Veer-Zaara_2004.0.jpg",
    "Auto Focus": "posters/Auto_Focus_2002.0.jpg",
    "We Need to Talk About Kevin": "posters/We_Need_to_Talk_About_Kevin_2011.0.jpg",
    "Losin' It": "posters/Losin_It_1983.0.jpg",
    "I Hope They Serve Beer in Hell": "posters/I_Hope_They_Serve_Beer_in_Hell_2009.0.jpg",
    "Hesher": "posters/Hesher_2010.0.jpg",
    "Freeheld": "posters/Freeheld_2015.0.jpg",
    "The Extra Man": "posters/The_Extra_Man_2010.0.jpg",
    "Hard to Be a God": "posters/Hard_to_Be_a_God_2013.0.jpg",
    "The Snow Queen": "posters/The_Snow_Queen_2012.0.jpg",
    "Stargate: The Ark of Truth": "posters/Stargate__The_Ark_of_Truth_2008.0.jpg",
    "Dazed and Confused": "posters/Dazed_and_Confused_1993.0.jpg",
    "House at the End of the Street": "posters/House_at_the_End_of_the_Street_2012.0.jpg",
    "Incendies": "posters/Incendies_2010.0.jpg",
    "Annabelle": "posters/Annabelle_2014.0.jpg",
    "Boyz n the Hood": "posters/Boyz_n_the_Hood_1991.0.jpg",
    "La Bamba": "posters/La_Bamba_1987.0.jpg",
    "Dressed to Kill": "posters/Dressed_to_Kill_1980.0.jpg",
    "Go": "posters/Go_1999.0.jpg",
    "Friends with Money": "posters/Friends_with_Money_2006.0.jpg",
    "The Andromeda Strain": "posters/The_Andromeda_Strain_1971.0.jpg",
    "Shame": "posters/Shame_2011.0.jpg",
    "Layer Cake": "posters/Layer_Cake_2004.0.jpg",
    "The Work and the Glory II: American Zion": "posters/The_Work_and_the_Glory_II__American_Zion_2005.0.jpg",
    "The East": "posters/The_East_2013.0.jpg",
    "A Home at the End of the World": "posters/A_Home_at_the_End_of_the_World_2004.0.jpg",
    "The Messenger": "posters/The_Messenger_2009.0.jpg",
    "The Terminator": "posters/The_Terminator_1984.0.jpg",
    "Good bye, Lenin!": "posters/Good_bye,_Lenin!_2003.0.jpg",
    "The Return of the Living Dead": "posters/The_Return_of_the_Living_Dead_1985.0.jpg",
    "Mallrats": "posters/Mallrats_1995.0.jpg",
    "Grease": "posters/Grease_1978.0.jpg",
    "Platoon": "posters/Platoon_1986.0.jpg",
    "Fahrenheit 9/11": "posters/Fahrenheit_9_11_2004.0.jpg",
    "Butch Cassidy and the Sundance Kid": "posters/Butch_Cassidy_and_the_Sundance_Kid_1969.0.jpg",
    "Mary Poppins": "posters/Mary_Poppins_1964.0.jpg",
    "West Side Story": "posters/West_Side_Story_1961.0.jpg",
    "Caddyshack": "posters/Caddyshack_1980.0.jpg",
    "The Wood": "posters/The_Wood_1999.0.jpg",
    "The Usual Suspects": "posters/The_Usual_Suspects_1995.0.jpg",
    "A Nightmare on Elm Street 5: The Dream Child": "posters/A_Nightmare_on_Elm_Street_5__The_Dream_Child_1989.0.jpg",
    "National Lampoon’s Van Wilder": "posters/National_Lampoon’s_Van_Wilder_2002.0.jpg",
    "The Wrestler": "posters/The_Wrestler_2008.0.jpg",
    "Duel in the Sun": "posters/Duel_in_the_Sun_1946.0.jpg",
    "Escape from New York": "posters/Escape_from_New_York_1981.0.jpg",
    "Daddy Day Camp": "posters/Daddy_Day_Camp_2007.0.jpg",
    "Mr. Nice Guy": "posters/Mr._Nice_Guy_1997.0.jpg",
    "A Mighty Wind": "posters/A_Mighty_Wind_2003.0.jpg",
    "Sliding Doors": "posters/Sliding_Doors_1998.0.jpg",
    "Tales from the Hood": "posters/Tales_from_the_Hood_1995.0.jpg",
    "The Last King of Scotland": "posters/The_Last_King_of_Scotland_2006.0.jpg",
    "Halloween 5: The Revenge of Michael Myers": "posters/Halloween_5__The_Revenge_of_Michael_Myers_1989.0.jpg",
    "Bernie": "posters/Bernie_2012.0.jpg",
    "Dolphins and Whales: Tribes of the Ocean": "posters/Dolphins_and_Whales__Tribes_of_the_Ocean_2008.0.jpg",
    "200 Cigarettes": "posters/200_Cigarettes_1999.0.jpg",
    "The Words": "posters/The_Words_2012.0.jpg",
    "City Island": "posters/City_Island_2009.0.jpg",
    "The Guard": "posters/The_Guard_2011.0.jpg",
    "College": "posters/College_2008.0.jpg",
    "The Virgin Suicides": "posters/The_Virgin_Suicides_1999.0.jpg",
    "Wish I Was Here": "posters/Wish_I_Was_Here_2014.0.jpg",
    "Simply Irresistible": "posters/Simply_Irresistible_1999.0.jpg",
    "Only the Strong": "posters/Only_the_Strong_1993.0.jpg",
    "Shattered Glass": "posters/Shattered_Glass_2003.0.jpg",
    "Novocaine": "posters/Novocaine_2001.0.jpg",
    "The Wild Bunch": "posters/The_Wild_Bunch_1969.0.jpg",
    "The Wackness": "posters/The_Wackness_2008.0.jpg",
    "Beastmaster 2: Through the Portal of Time": "posters/Beastmaster_2__Through_the_Portal_of_Time_1991.0.jpg",
    "The 5th Quarter": "posters/manual/The 5th Quarter(2010).jpg",
    "Snow Flower and the Secret Fan": "posters/Snow_Flower_and_the_Secret_Fan_2011.0.jpg",
    "Videodrome": "posters/Videodrome_1983.0.jpg",
    "The Spanish Apartment": "posters/The_Spanish_Apartment_2002.0.jpg",
    "Winter in Wartime": "posters/Winter_in_Wartime_2008.0.jpg",
    "The Train": "posters/The_Train_1964.0.jpg",
    "The Protector": "posters/The_Protector_2005.0.jpg",
    "Bend It Like Beckham": "posters/Bend_It_Like_Beckham_2002.0.jpg",
    "Crossover": "posters/Crossover_2006.0.jpg",
    "[REC]²": "posters/[REC]²_2009.0.jpg",
    "The Sting": "posters/The_Sting_1973.0.jpg",
    "Chariots of Fire": "posters/Chariots_of_Fire_1981.0.jpg",
    "High Plains Drifter": "posters/High_Plains_Drifter_1973.0.jpg",
    "Galaxina": "posters/Galaxina_1980.0.jpg",
    "Mambo Italiano": "posters/Mambo_Italiano_2003.0.jpg",
    "Wonderland": "posters/Wonderland_2003.0.jpg",
    "Do the Right Thing": "posters/Do_the_Right_Thing_1989.0.jpg",
    "Rang De Basanti": "posters/Rang_De_Basanti_2006.0.jpg",
    "Miss Julie": "posters/Miss_Julie_2014.0.jpg",
    "Saw II": "posters/Saw_II_2005.0.jpg",
    "10 Cloverfield Lane": "posters/10_Cloverfield_Lane_2016.0.jpg",
    "Jackass: The Movie": "posters/Jackass__The_Movie_2002.0.jpg",
    "Lights Out": "posters/Lights_Out_2016.0.jpg",
    "Paranormal Activity 3": "posters/Paranormal_Activity_3_2011.0.jpg",
    "Ouija": "posters/Ouija_2014.0.jpg",
    "A Nightmare on Elm Street 3: Dream Warriors": "posters/A_Nightmare_on_Elm_Street_3__Dream_Warriors_1987.0.jpg",
    "Instructions Not Included": "posters/Instructions_Not_Included_2013.0.jpg",
    "Paranormal Activity 4": "posters/Paranormal_Activity_4_2012.0.jpg",
    "The Robe": "posters/The_Robe_1953.0.jpg",
    "The Return of the Pink Panther": "posters/The_Return_of_the_Pink_Panther_1975.0.jpg",
    "Freddy's Dead: The Final Nightmare": "posters/Freddys_Dead__The_Final_Nightmare_1991.0.jpg",
    "Monster": "posters/Monster_2003.0.jpg",
    "20,000 Leagues Under the Sea": "posters/20,000_Leagues_Under_the_Sea_1954.0.jpg",
    "Paranormal Activity: The Marked Ones": "posters/Paranormal_Activity__The_Marked_Ones_2014.0.jpg",
    "The Elephant Man": "posters/The_Elephant_Man_1980.0.jpg",
    "Dallas Buyers Club": "posters/Dallas_Buyers_Club_2013.0.jpg",
    "The Lazarus Effect": "posters/The_Lazarus_Effect_2015.0.jpg",
    "Memento": "posters/Memento_2000.0.jpg",
    "Oculus": "posters/Oculus_2013.0.jpg",
    "Clerks II": "posters/Clerks_II_2006.0.jpg",
    "Billy Elliot": "posters/Billy_Elliot_2000.0.jpg",
    "The Way Way Back": "posters/The_Way_Way_Back_2013.0.jpg",
    "The Man from Snowy River": "posters/The_Man_from_Snowy_River_1982.0.jpg",
    "Our Idiot Brother": "posters/Our_Idiot_Brother_2011.0.jpg",
    "Race": "posters/Race_2016.0.jpg",
    "As Above, So Below": "posters/As_Above,_So_Below_2014.0.jpg",
    "Still Alice": "posters/Still_Alice_2014.0.jpg",
    "The Egyptian": "posters/The_Egyptian_1954.0.jpg",
    "Nighthawks": "posters/Nighthawks_1981.0.jpg",
    "Friday the 13th Part VIII: Jason Takes Manhattan": "posters/Friday_the_13th_Part_VIII__Jason_Takes_Manhattan_1989.0.jpg",
    "My Big Fat Greek Wedding": "posters/My_Big_Fat_Greek_Wedding_2002.0.jpg",
    "Spring Breakers": "posters/Spring_Breakers_2013.0.jpg",
    "Halloween: The Curse of Michael Myers": "posters/Halloween__The_Curse_of_Michael_Myers_1995.0.jpg",
    "Y Tu Mamá También": "posters/Y_Tu_Mamá_También_2001.0.jpg",
    "Shaun of the Dead": "posters/Shaun_of_the_Dead_2004.0.jpg",
    "Lone Star": "posters/Lone_Star_1996.0.jpg",
    "Halloween 4: The Return of Michael Myers": "posters/Halloween_4__The_Return_of_Michael_Myers_1988.0.jpg",
    "Lone Wolf McQuade": "posters/Lone_Wolf_McQuade_1983.0.jpg",
    "Apollo 18": "posters/Apollo_18_2011.0.jpg",
    "Sunshine Cleaning": "posters/Sunshine_Cleaning_2008.0.jpg",
    "No Escape": "posters/No_Escape_2015.0.jpg",
    "Solomon and Sheba": "posters/Solomon_and_Sheba_1959.0.jpg",
    "Fifty Shades of Black": "posters/Fifty_Shades_of_Black_2016.0.jpg",
    "The Barbarian Invasions": "posters/The_Barbarian_Invasions_2003.0.jpg",
    "Force 10 from Navarone": "posters/Force_10_from_Navarone_1978.0.jpg",
    "Once Upon a Time in the West": "posters/Once_Upon_a_Time_in_the_West_1968.0.jpg",
    "Made": "posters/Made_2001.0.jpg",
    "Moon": "posters/Moon_2009.0.jpg",
    "Sea Rex 3D: Journey to a Prehistoric World": "posters/Sea_Rex_3D__Journey_to_a_Prehistoric_World_2010.0.jpg",
    "The Sweet Hereafter": "posters/The_Sweet_Hereafter_1997.0.jpg",
    "Of Gods and Men": "posters/Of_Gods_and_Men_2010.0.jpg",
    "Bottle Shock": "posters/Bottle_Shock_2008.0.jpg",
    "Heavenly Creatures": "posters/Heavenly_Creatures_1994.0.jpg",
    "90 Minutes in Heaven": "posters/90_Minutes_in_Heaven_2015.0.jpg",
    "Everything Must Go": "posters/Everything_Must_Go_2010.0.jpg",
    "Zero Effect": "posters/Zero_Effect_1998.0.jpg",
    "The Machinist": "posters/The_Machinist_2004.0.jpg",
    "Kill the Messenger": "posters/Kill_the_Messenger_2014.0.jpg",
    "Rabbit Hole": "posters/Rabbit_Hole_2010.0.jpg",
    "Party Monster": "posters/Party_Monster_2003.0.jpg",
    "Green Room": "posters/Green_Room_2016.0.jpg",
    "Atlas Shrugged Part III: Who is John Galt?": "posters/Atlas_Shrugged_Part_III__Who_is_John_Galt__2014.0.jpg",
    "Bottle Rocket": "posters/Bottle_Rocket_1996.0.jpg",
    "Tucker and Dale vs Evil": "posters/Tucker_and_Dale_vs_Evil_2010.0.jpg",
    "The Visit": "posters/The_Visit_2015.0.jpg",
    "Redacted": "posters/Redacted_2007.0.jpg",
    "Soul Kitchen": "posters/Soul_Kitchen_2009.0.jpg",
    "Sling Blade": "posters/Sling_Blade_1996.0.jpg",
    "The Awakening": "posters/The_Awakening_2011.0.jpg",
    "Hostel": "posters/Hostel_2005.0.jpg",
    "Take Shelter": "posters/Take_Shelter_2011.0.jpg",
    "The Texas Chainsaw Massacre 2": "posters/The_Texas_Chainsaw_Massacre_2_1986.0.jpg",
    "Pat Garrett & Billy the Kid": "posters/Pat_Garrett_&_Billy_the_Kid_1973.0.jpg",
    "Only God Forgives": "posters/Only_God_Forgives_2013.0.jpg",
    "Police Academy": "posters/Police_Academy_1984.0.jpg",
    "The Blue Lagoon": "posters/The_Blue_Lagoon_1980.0.jpg",
    "Four Weddings and a Funeral": "posters/Four_Weddings_and_a_Funeral_1994.0.jpg",
    "Fast Times at Ridgemont High": "posters/Fast_Times_at_Ridgemont_High_1982.0.jpg",
    "Moby Dick": "posters/Moby_Dick_1956.0.jpg",
    "25th Hour": "posters/25th_Hour_2002.0.jpg",
    "Bound": "posters/Bound_1996.0.jpg",
    "Requiem for a Dream": "posters/Requiem_for_a_Dream_2000.0.jpg",
    "Moms' Night Out": "posters/Moms_Night_Out_2014.0.jpg",
    "Donnie Darko": "posters/Donnie_Darko_2001.0.jpg",
    "Life During Wartime": "posters/Life_During_Wartime_2009.0.jpg",
    "After.Life": "posters/After.Life_2010.0.jpg",
    "One Flew Over the Cuckoo's Nest": "posters/One_Flew_Over_the_Cuckoos_Nest_1975.0.jpg",
    "Airlift": "posters/Airlift_2016.0.jpg",
    "The Sweeney": "posters/The_Sweeney_2012.0.jpg",
    "Whale Rider": "posters/Whale_Rider_2003.0.jpg",
    "Night Watch": "posters/Night_Watch_2004.0.jpg",
    "The Crying Game": "posters/The_Crying_Game_1992.0.jpg",
    "Porky's": "posters/Porkys_1981.0.jpg",
    "Night of the Living Dead": "posters/Night_of_the_Living_Dead_1968.0.jpg",
    "Lost in Translation": "posters/Lost_in_Translation_2003.0.jpg",
    "Annie Hall": "posters/Annie_Hall_1977.0.jpg",
    "The Greatest Show on Earth": "posters/The_Greatest_Show_on_Earth_1952.0.jpg",
    "Monster's Ball": "posters/Monsters_Ball_2001.0.jpg",
    "Maggie": "posters/Maggie_2015.0.jpg",
    "Leaving Las Vegas": "posters/Leaving_Las_Vegas_1995.0.jpg",
    "The Boy Next Door": "posters/The_Boy_Next_Door_2015.0.jpg",
    "Trapeze": "posters/Trapeze_1956.0.jpg",
    "The Kids Are All Right": "posters/The_Kids_Are_All_Right_2010.0.jpg",
    "They Live": "posters/They_Live_1988.0.jpg",
    "The Great Escape": "posters/The_Great_Escape_1963.0.jpg",
    "The Last Exorcism Part II": "posters/The_Last_Exorcism_Part_II_2013.0.jpg",
    "Boyhood": "posters/Boyhood_2014.0.jpg",
    "Scoop": "posters/Scoop_2006.0.jpg",
    "The Wash": "posters/The_Wash_2001.0.jpg",
    "3 Strikes": "posters/3_Strikes_2000.0.jpg",
    "The Misfits": "posters/The_Misfits_1961.0.jpg",
    "Topaz": "posters/Topaz_1969.0.jpg",
    "Let's Go to Prison": "posters/Lets_Go_to_Prison_2006.0.jpg",
    "Four Rooms": "posters/Four_Rooms_1995.0.jpg",
    "Secretary": "posters/Secretary_2002.0.jpg",
    "Talk Radio": "posters/Talk_Radio_1988.0.jpg",
    "You Kill Me": "posters/You_Kill_Me_2007.0.jpg",
    "Red State": "posters/Red_State_2011.0.jpg",
    "Mirrormask": "posters/Mirrormask_2005.0.jpg",
    "Joe": "posters/Joe_2014.0.jpg",
    "Shooting Fish": "posters/Shooting_Fish_1997.0.jpg",
    "Prison": "posters/Prison_1988.0.jpg",
    "Trust": "posters/Trust_2010.0.jpg",
    "Adore": "posters/Adore_2013.0.jpg",
    "Mondays in the Sun": "posters/Mondays_in_the_Sun_2002.0.jpg",
    "Another Happy Day": "posters/Another_Happy_Day_2011.0.jpg",
    "A Lonely Place to Die": "posters/A_Lonely_Place_to_Die_2011.0.jpg",
    "Hell's Angels": "posters/Hells_Angels_1930.0.jpg",
    "A Man for All Seasons": "posters/A_Man_for_All_Seasons_1966.0.jpg",
    "Network": "posters/Network_1976.0.jpg",
    "Gone with the Wind": "posters/Gone_with_the_Wind_1939.0.jpg",
    "Annie Get Your Gun": "posters/Annie_Get_Your_Gun_1950.0.jpg",
    "Four Lions": "posters/Four_Lions_2010.0.jpg",
    "The Pirate": "posters/The_Pirate_1948.0.jpg",
    "The History Boys": "posters/The_History_Boys_2006.0.jpg",
    "Midnight Cowboy": "posters/Midnight_Cowboy_1969.0.jpg",
    "The Full Monty": "posters/The_Full_Monty_1997.0.jpg",
    "Airplane!": "posters/Airplane!_1980.0.jpg",
    "Friday": "posters/Friday_1995.0.jpg",
    "Menace II Society": "posters/Menace_II_Society_1993.0.jpg",
    "Creepshow 2": "posters/Creepshow_2_1987.0.jpg",
    "The Ballad of Cable Hogue": "posters/The_Ballad_of_Cable_Hogue_1970.0.jpg",
    "In Cold Blood": "posters/In_Cold_Blood_1967.0.jpg",
    "The Nun's Story": "posters/The_Nuns_Story_1959.0.jpg",
    "Harper": "posters/Harper_1966.0.jpg",
    "Frenzy": "posters/Frenzy_1972.0.jpg",
    "The Witch": "posters/The_Witch_2016.0.jpg",
    "She's the One": "posters/Shes_the_One_1996.0.jpg",
    "Gods and Monsters": "posters/Gods_and_Monsters_1998.0.jpg",
    "The Secret in Their Eyes": "posters/The_Secret_in_Their_Eyes_2009.0.jpg",
    "Evil Dead II": "posters/Evil_Dead_II_1987.0.jpg",
    "Troll Hunter": "posters/Troll_Hunter_2010.0.jpg",
    "Winter Passing": "posters/Winter_Passing_2006.0.jpg",
    "High Anxiety": "posters/High_Anxiety_1977.0.jpg",
    "March of the Penguins": "posters/March_of_the_Penguins_2005.0.jpg",
    "Margin Call": "posters/Margin_Call_2011.0.jpg",
    "Choke": "posters/Choke_2008.0.jpg",
    "Whiplash": "posters/Whiplash_2014.0.jpg",
    "City of God": "posters/City_of_God_2002.0.jpg",
    "Human Traffic": "posters/Human_Traffic_1999.0.jpg",
    "The Hunt": "posters/The_Hunt_2012.0.jpg",
    "Rosemary's Baby": "posters/Rosemarys_Baby_1968.0.jpg",
    "The Man Who Shot Liberty Valance": "posters/The_Man_Who_Shot_Liberty_Valance_1962.0.jpg",
    "Beginners": "posters/Beginners_2010.0.jpg",
    "Animal House": "posters/Animal_House_1978.0.jpg",
    "Goldfinger": "posters/Goldfinger_1964.0.jpg",
    "It's a Wonderful Life": "posters/Its_a_Wonderful_Life_1946.0.jpg",
    "Trainspotting": "posters/Trainspotting_1996.0.jpg",
    "Paranormal Activity 2": "posters/Paranormal_Activity_2_2010.0.jpg",
    "Bowling for Columbine": "posters/Bowling_for_Columbine_2002.0.jpg",
    "A Nightmare on Elm Street Part 2: Freddy's Revenge": "posters/A_Nightmare_on_Elm_Street_Part_2__Freddys_Revenge_1985.0.jpg",
    "A Room with a View": "posters/A_Room_with_a_View_1985.0.jpg",
    "The Purge": "posters/The_Purge_2013.0.jpg",
    "Sinister": "posters/Sinister_2012.0.jpg",
    "Martin Lawrence Live: Runteldat": "posters/Martin_Lawrence_Live__Runteldat_2002.0.jpg",
    "Cat on a Hot Tin Roof": "posters/Cat_on_a_Hot_Tin_Roof_1958.0.jpg",
    "Beneath the Planet of the Apes": "posters/Beneath_the_Planet_of_the_Apes_1970.0.jpg",
    "Air Bud": "posters/Air_Bud_1997.0.jpg",
    "Pokémon: Spell of the Unknown": "posters/Pokémon__Spell_of_the_Unknown_2000.0.jpg",
    "Friday the 13th Part VI: Jason Lives": "posters/Friday_the_13th_Part_VI__Jason_Lives_1986.0.jpg",
    "The Bridge on the River Kwai": "posters/The_Bridge_on_the_River_Kwai_1957.0.jpg",
    "Spaced Invaders": "posters/Spaced_Invaders_1990.0.jpg",
    "Family Plot": "posters/Family_Plot_1976.0.jpg",
    "The Apartment": "posters/The_Apartment_1960.0.jpg",
    "Jason Goes to Hell: The Final Friday": "posters/Jason_Goes_to_Hell__The_Final_Friday_1993.0.jpg",
    "Torn Curtain": "posters/Torn_Curtain_1966.0.jpg",
    "Dave Chappelle's Block Party": "posters/Dave_Chappelles_Block_Party_2005.0.jpg",
    "Elmer Gantry": "posters/Elmer_Gantry_1960.0.jpg",
    "Judgment at Nuremberg": "posters/Judgment_at_Nuremberg_1961.0.jpg",
    "Red River": "posters/Red_River_1948.0.jpg",
    "Before Midnight": "posters/Before_Midnight_2013.0.jpg",
    "Phantasm II": "posters/Phantasm_II_1988.0.jpg",
    "Woman Thou Art Loosed": "posters/Woman_Thou_Art_Loosed_2004.0.jpg",
    "East Is East": "posters/East_Is_East_1999.0.jpg",
    "Kama Sutra - A Tale of Love": "posters/Kama_Sutra_-_A_Tale_of_Love_1996.0.jpg",
    "Willy Wonka & the Chocolate Factory": "posters/Willy_Wonka_&_the_Chocolate_Factory_1971.0.jpg",
    "Jawbreaker": "posters/Jawbreaker_1999.0.jpg",
    "Basquiat": "posters/Basquiat_1996.0.jpg",
    "Tsotsi": "posters/Tsotsi_2005.0.jpg",
    "Happiness": "posters/Happiness_1998.0.jpg",
    "Tusk": "posters/Tusk_2014.0.jpg",
    "Oldboy": "posters/Oldboy_2003.0.jpg",
    "Hobo with a Shotgun": "posters/Hobo_with_a_Shotgun_2011.0.jpg",
    "Fish Tank": "posters/Fish_Tank_2009.0.jpg",
    "Bachelorette": "posters/Bachelorette_2012.0.jpg",
    "Demonic": "posters/Demonic_2015.0.jpg",
    "Point Blank": "posters/Point_Blank_1967.0.jpg",
    "Central Station": "posters/Central_Station_1998.0.jpg",
    "Pocketful of Miracles": "posters/Pocketful_of_Miracles_1961.0.jpg",
    "Freakonomics": "posters/Freakonomics_2010.0.jpg",
    "Hustle & Flow": "posters/Hustle_&_Flow_2005.0.jpg",
    "Some Like It Hot": "posters/Some_Like_It_Hot_1959.0.jpg",
    "Friday the 13th Part VII: The New Blood": "posters/Friday_the_13th_Part_VII__The_New_Blood_1988.0.jpg",
    "The Wizard of Oz": "posters/The_Wizard_of_Oz_1939.0.jpg",
    "Young Frankenstein": "posters/Young_Frankenstein_1974.0.jpg",
    "Diary of the Dead": "posters/Diary_of_the_Dead_2007.0.jpg",
    "The Black Stallion": "posters/The_Black_Stallion_1979.0.jpg",
    "Donovan's Reef": "posters/Donovans_Reef_1963.0.jpg",
    "A Guy Named Joe": "posters/manual/A Guy Named Joe(1943).jpg",
    "Blazing Saddles": "posters/Blazing_Saddles_1974.0.jpg",
    "Friday the 13th: The Final Chapter": "posters/Friday_the_13th__The_Final_Chapter_1984.0.jpg",
    "Ida": "posters/Ida_2013.0.jpg",
    "Riding Giants": "posters/Riding_Giants_2004.0.jpg",
    "Timecrimes": "posters/Timecrimes_2007.0.jpg",
    "Singin' in the Rain": "posters/Singin_in_the_Rain_1952.0.jpg",
    "A Haunted House": "posters/A_Haunted_House_2013.0.jpg",
    "2016: Obama's America": "posters/2016__Obamas_America_2012.0.jpg",
    "Halloween III: Season of the Witch": "posters/Halloween_III__Season_of_the_Witch_1982.0.jpg",
    "Escape from the Planet of the Apes": "posters/Escape_from_the_Planet_of_the_Apes_1971.0.jpg",
    "Hud": "posters/Hud_1963.0.jpg",
    "Garden State": "posters/Garden_State_2004.0.jpg",
    "Before Sunrise": "posters/Before_Sunrise_1995.0.jpg",
    "Robot & Frank": "posters/Robot_&_Frank_2012.0.jpg",
    "The Spectacular Now": "posters/The_Spectacular_Now_2013.0.jpg",
    "Sleep Dealer": "posters/Sleep_Dealer_2008.0.jpg",
    "Super": "posters/Super_2010.0.jpg",
    "Get on the Bus": "posters/Get_on_the_Bus_1996.0.jpg",
    "Idiocracy": "posters/Idiocracy_2006.0.jpg",
    "This Is England": "posters/This_Is_England_2006.0.jpg",
    "Bathing Beauty": "posters/Bathing_Beauty_1944.0.jpg",
    "Show Boat": "posters/Show_Boat_1951.0.jpg",
    "Fantasia": "posters/Fantasia_1940.0.jpg",
    "Friday the 13th Part III": "posters/Friday_the_13th_Part_III_1982.0.jpg",
    "Friday the 13th: A New Beginning": "posters/Friday_the_13th__A_New_Beginning_1985.0.jpg",
    "The Valley of Decision": "posters/The_Valley_of_Decision_1945.0.jpg",
    "The Best Years of Our Lives": "posters/The_Best_Years_of_Our_Lives_1946.0.jpg",
    "[REC]": "posters/[REC]_2007.0.jpg",
    "From Russia with Love": "posters/From_Russia_with_Love_1963.0.jpg",
    "Sleeper": "posters/Sleeper_1973.0.jpg",
    "It Follows": "posters/It_Follows_2015.0.jpg",
    "Everything You Always Wanted to Know About Sex *But Were Afraid to Ask": "posters/Everything_You_Always_Wanted_to_Know_About_Sex__But_Were_Afraid_to_Ask_1972.0.jpg",
    "To Kill a Mockingbird": "posters/To_Kill_a_Mockingbird_1962.0.jpg",
    "Mad Max 2: The Road Warrior": "posters/Mad_Max_2__The_Road_Warrior_1981.0.jpg",
    "Boys Don't Cry": "posters/Boys_Dont_Cry_1999.0.jpg",
    "Silent House": "posters/Silent_House_2011.0.jpg",
    "The Lives of Others": "posters/The_Lives_of_Others_2006.0.jpg",
    "Courageous": "posters/Courageous_2011.0.jpg",
    "The Hustler": "posters/The_Hustler_1961.0.jpg",
    "Boom Town": "posters/Boom_Town_1940.0.jpg",
    "The Triplets of Belleville": "posters/The_Triplets_of_Belleville_2003.0.jpg",
    "Before Sunset": "posters/Before_Sunset_2004.0.jpg",
    "Amores perros": "posters/Amores_perros_2000.0.jpg",
    "Thirteen": "posters/Thirteen_2003.0.jpg",
    "Gentleman's Agreement": "posters/Gentlemans_Agreement_1947.0.jpg",
    "Winter's Bone": "posters/Winters_Bone_2010.0.jpg",
    "Alexander's Ragtime Band": "posters/Alexanders_Ragtime_Band_1938.0.jpg",
    "Inside Job": "posters/Inside_Job_2010.0.jpg",
    "We Are Your Friends": "posters/We_Are_Your_Friends_2015.0.jpg",
    "Harsh Times": "posters/Harsh_Times_2005.0.jpg",
    "Captive": "posters/Captive_2015.0.jpg",
    "Full Frontal": "posters/Full_Frontal_2002.0.jpg",
    "Shortbus": "posters/Shortbus_2006.0.jpg",
    "Waltz with Bashir": "posters/Waltz_with_Bashir_2008.0.jpg",
    "The Book of Mormon Movie, Volume 1: The Journey": "posters/The_Book_of_Mormon_Movie,_Volume_1__The_Journey_2003.0.jpg",
    "No End in Sight": "posters/No_End_in_Sight_2007.0.jpg",
    "The Diary of a Teenage Girl": "posters/The_Diary_of_a_Teenage_Girl_2015.0.jpg",
    "Inside Deep Throat": "posters/Inside_Deep_Throat_2005.0.jpg",
    "The Virginity Hit": "posters/The_Virginity_Hit_2010.0.jpg",
    "Subway": "posters/Subway_1985.0.jpg",
    "Six-String Samurai": "posters/Six-String_Samurai_1998.0.jpg",
    "It's All Gone Pete Tong": "posters/Its_All_Gone_Pete_Tong_2004.0.jpg",
    "Saint John of Las Vegas": "posters/Saint_John_of_Las_Vegas_2009.0.jpg",
    "Stonewall": "posters/Stonewall_2015.0.jpg",
    "Roadside Romeo": "posters/Roadside_Romeo_2008.0.jpg",
    "Sherrybaby": "posters/Sherrybaby_2006.0.jpg",
    "Bananas": "posters/Bananas_1971.0.jpg",
    "Buried": "posters/Buried_2010.0.jpg",
    "The Last Exorcism": "posters/The_Last_Exorcism_2010.0.jpg",
    "A Streetcar Named Desire": "posters/A_Streetcar_Named_Desire_1951.0.jpg",
    "Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb": "posters/Dr._Strangelove_or__How_I_Learned_to_Stop_Worrying_and_Love_the_Bomb_1964.0.jpg",
    "Beasts of the Southern Wild": "posters/Beasts_of_the_Southern_Wild_2012.0.jpg",
    "Battle for the Planet of the Apes": "posters/Battle_for_the_Planet_of_the_Apes_1973.0.jpg",
    "Higher Ground": "posters/Higher_Ground_2011.0.jpg",
    "Hang 'em High": "posters/Hang_em_High_1968.0.jpg",
    "Run Lola Run": "posters/Run_Lola_Run_1998.0.jpg",
    "May": "posters/May_2002.0.jpg",
    "Conquest of the Planet of the Apes": "posters/Conquest_of_the_Planet_of_the_Apes_1972.0.jpg",
    "I Spit on Your Grave": "posters/I_Spit_on_Your_Grave_2010.0.jpg",
    "Happy, Texas": "posters/Happy,_Texas_1999.0.jpg",
    "The Lunchbox": "posters/The_Lunchbox_2013.0.jpg",
    "You Can't Take It With You": "posters/You_Cant_Take_It_With_You_1938.0.jpg",
    "From Here to Eternity": "posters/From_Here_to_Eternity_1953.0.jpg",
    "She Wore a Yellow Ribbon": "posters/She_Wore_a_Yellow_Ribbon_1949.0.jpg",
    "The Conversation": "posters/The_Conversation_1974.0.jpg",
    "Waitress": "posters/Waitress_2007.0.jpg",
    "Bloodsport": "posters/Bloodsport_1988.0.jpg",
    "Mr. Smith Goes to Washington": "posters/Mr._Smith_Goes_to_Washington_1939.0.jpg",
    "Kids": "posters/Kids_1995.0.jpg",
    "The Squid and the Whale": "posters/The_Squid_and_the_Whale_2005.0.jpg",
    "Kissing Jessica Stein": "posters/Kissing_Jessica_Stein_2001.0.jpg",
    "Spellbound": "posters/Spellbound_1945.0.jpg",
    "Buffalo '66": "posters/Buffalo_66_1998.0.jpg",
    "Insidious": "posters/Insidious_2010.0.jpg",
    "Repo Man": "posters/Repo_Man_1984.0.jpg",
    "The Ballad of Jack and Rose": "posters/The_Ballad_of_Jack_and_Rose_2005.0.jpg",
    "The To Do List": "posters/The_To_Do_List_2013.0.jpg",
    "Killing Zoe": "posters/Killing_Zoe_1993.0.jpg",
    "The Believer": "posters/The_Believer_2001.0.jpg",
    "Session 9": "posters/Session_9_2001.0.jpg",
    "My Name Is Bruce": "posters/My_Name_Is_Bruce_2007.0.jpg",
    "The Lords of Salem": "posters/The_Lords_of_Salem_2012.0.jpg",
    "Snow White and the Seven Dwarfs": "posters/Snow_White_and_the_Seven_Dwarfs_1937.0.jpg",
    "Shalako": "posters/Shalako_1968.0.jpg",
    "Lock, Stock and Two Smoking Barrels": "posters/Lock,_Stock_and_Two_Smoking_Barrels_1998.0.jpg",
    "Journey from the Fall": "posters/Journey_from_the_Fall_2006.0.jpg",
    "Rebecca": "posters/Rebecca_1940.0.jpg",
    "Friday the 13th Part 2": "posters/Friday_the_13th_Part_2_1981.0.jpg",
    "The Lost Weekend": "posters/The_Lost_Weekend_1945.0.jpg",
    "C.H.U.D.": "posters/C.H.U.D._1984.0.jpg",
    "Niagara": "posters/Niagara_1953.0.jpg",
    "How Green Was My Valley": "posters/How_Green_Was_My_Valley_1941.0.jpg",
    "Saw": "posters/Saw_2004.0.jpg",
    "Super Troopers": "posters/Super_Troopers_2001.0.jpg",
    "The Trouble with Harry": "posters/The_Trouble_with_Harry_1955.0.jpg",
    "Home Run": "posters/Home_Run_2013.0.jpg",
    "Reservoir Dogs": "posters/Reservoir_Dogs_1992.0.jpg",
    "The Good, the Bad and the Ugly": "posters/The_Good,_the_Bad_and_the_Ugly_1966.0.jpg",
    "The Charge of the Light Brigade": "posters/The_Charge_of_the_Light_Brigade_1936.0.jpg",
    "Airborne": "posters/Airborne_1993.0.jpg",
    "Waiting...": "posters/Waiting..._2005.0.jpg",
    "From a Whisper to a Scream": "posters/From_a_Whisper_to_a_Scream_1987.0.jpg",
    "The Raid": "posters/The_Raid_2011.0.jpg",
    "Casablanca": "posters/Casablanca_1942.0.jpg",
    "Rocky": "posters/Rocky_1976.0.jpg",
    "Tom Jones": "posters/Tom_Jones_1963.0.jpg",
    "Unfriended": "posters/Unfriended_2015.0.jpg",
    "Taxi Driver": "posters/Taxi_Driver_1976.0.jpg",
    "The Howling": "posters/The_Howling_1981.0.jpg",
    "Dr. No": "posters/Dr._No_1962.0.jpg",
    "Hellraiser": "posters/Hellraiser_1987.0.jpg",
    "God's Not Dead 2": "posters/Gods_Not_Dead_2_2016.0.jpg",
    "Cry_Wolf": "posters/Cry_Wolf_2005.0.jpg",
    "Godzilla 2000": "posters/Godzilla_2000_1999.0.jpg",
    "Blue Valentine": "posters/Blue_Valentine_2010.0.jpg",
    "Transamerica": "posters/Transamerica_2005.0.jpg",
    "The Devil Inside": "posters/The_Devil_Inside_2012.0.jpg",
    "Beyond the Valley of the Dolls": "posters/Beyond_the_Valley_of_the_Dolls_1970.0.jpg",
    "Love Me Tender": "posters/Love_Me_Tender_1956.0.jpg",
    "An Inconvenient Truth": "posters/An_Inconvenient_Truth_2006.0.jpg",
    "Sands of Iwo Jima": "posters/Sands_of_Iwo_Jima_1949.0.jpg",
    "The Green Inferno": "posters/The_Green_Inferno_2014.0.jpg",
    "The Sessions": "posters/The_Sessions_2012.0.jpg",
    "Two Girls and a Guy": "posters/Two_Girls_and_a_Guy_1997.0.jpg",
    "Who Killed the Electric Car?": "posters/Who_Killed_the_Electric_Car__2006.0.jpg",
    "The Broken Hearts Club: A Romantic Comedy": "posters/The_Broken_Hearts_Club__A_Romantic_Comedy_2000.0.jpg",
    "Brigham City": "posters/Brigham_City_2001.0.jpg",
    "Fiza": "posters/Fiza_2000.0.jpg",
    "Blue Car": "posters/Blue_Car_2002.0.jpg",
    "The Act of Killing": "posters/The_Act_of_Killing_2012.0.jpg",
    "Taxi to the Dark Side": "posters/Taxi_to_the_Dark_Side_2007.0.jpg",
    "Charly": "posters/Charly_1968.0.jpg",
    "On the Waterfront": "posters/On_the_Waterfront_1954.0.jpg",
    "4 Months, 3 Weeks and 2 Days": "posters/4_Months,_3_Weeks_and_2_Days_2007.0.jpg",
    "Hard Candy": "posters/Hard_Candy_2005.0.jpg",
    "The Quiet": "posters/The_Quiet_2005.0.jpg",
    "Bambi": "posters/Bambi_1942.0.jpg",
    "Latter Days": "posters/Latter_Days_2003.0.jpg",
    "For a Good Time, Call...": "posters/For_a_Good_Time,_Call..._2012.0.jpg",
    "Ruby in Paradise": "posters/Ruby_in_Paradise_1993.0.jpg",
    "Raising Victor Vargas": "posters/Raising_Victor_Vargas_2002.0.jpg",
    "Dead Snow": "posters/Dead_Snow_2009.0.jpg",
    "American Graffiti": "posters/American_Graffiti_1973.0.jpg",
    "Safety Not Guaranteed": "posters/Safety_Not_Guaranteed_2012.0.jpg",
    "Kill List": "posters/Kill_List_2011.0.jpg",
    "High Noon": "posters/High_Noon_1952.0.jpg",
    "Hoop Dreams": "posters/Hoop_Dreams_1994.0.jpg",
    "L.I.E.": "posters/L.I.E._2001.0.jpg",
    "Half Nelson": "posters/Half_Nelson_2006.0.jpg",
    "Top Hat": "posters/Top_Hat_1935.0.jpg",
    "Woodstock": "posters/Woodstock_1970.0.jpg",
    "A Hard Day's Night": "posters/A_Hard_Days_Night_1964.0.jpg",
    "Fireproof": "posters/Fireproof_2008.0.jpg",
    "Open Water": "posters/Open_Water_2004.0.jpg",
    "Kingdom of the Spiders": "posters/Kingdom_of_the_Spiders_1977.0.jpg",
    "The Station Agent": "posters/The_Station_Agent_2003.0.jpg",
    "Beyond the Mat": "posters/Beyond_the_Mat_1999.0.jpg",
    "Sholem Aleichem: Laughing In The Darkness": "posters/Sholem_Aleichem__Laughing_In_The_Darkness_2012.0.jpg",
    "Mean Creek": "posters/Mean_Creek_2004.0.jpg",
    "Seven Samurai": "posters/Seven_Samurai_1954.0.jpg",
    "Monsters": "posters/Monsters_2010.0.jpg",
    "Conversations with Other Women": "posters/Conversations_with_Other_Women_2006.0.jpg",
    "42nd Street": "posters/42nd_Street_1933.0.jpg",
    "Napoleon Dynamite": "posters/Napoleon_Dynamite_2004.0.jpg",
    "Monty Python and the Holy Grail": "posters/Monty_Python_and_the_Holy_Grail_1975.0.jpg",
    "What Happens in Vegas": "posters/What_Happens_in_Vegas_2008.0.jpg",
    "My Beautiful Laundrette": "posters/My_Beautiful_Laundrette_1985.0.jpg",
    "Intolerance": "posters/Intolerance_1916.0.jpg",
    "The Broadway Melody": "posters/The_Broadway_Melody_1929.0.jpg",
    "The Evil Dead": "posters/The_Evil_Dead_1981.0.jpg",
    "Murderball": "posters/Murderball_2005.0.jpg",
    "12 Angry Men": "posters/12_Angry_Men_1957.0.jpg",
    "It Happened One Night": "posters/It_Happened_One_Night_1934.0.jpg",
    "Tupac: Resurrection": "posters/Tupac__Resurrection_2003.0.jpg",
    "Tumbleweeds": "posters/Tumbleweeds_1999.0.jpg",
    "Ayurveda: Art of Being": "posters/Ayurveda__Art_of_Being_2001.0.jpg",
    "Death Race 2000": "posters/Death_Race_2000_1975.0.jpg",
    "Chasing Amy": "posters/Chasing_Amy_1997.0.jpg",
    "Lovely & Amazing": "posters/Lovely_&_Amazing_2001.0.jpg",
    "Cube": "posters/Cube_1997.0.jpg",
    "Like Crazy": "posters/Like_Crazy_2011.0.jpg",
    "The Big Parade": "posters/The_Big_Parade_1925.0.jpg",
    "Bronson": "posters/Bronson_2008.0.jpg",
    "Burn": "posters/Burn_2012.0.jpg",
    "The Beast from 20,000 Fathoms": "posters/The_Beast_from_20,000_Fathoms_1953.0.jpg",
    "Mad Max": "posters/Mad_Max_1979.0.jpg",
    "Swingers": "posters/Swingers_1996.0.jpg",
    "A Fistful of Dollars": "posters/A_Fistful_of_Dollars_1964.0.jpg",
    "She Done Him Wrong": "posters/She_Done_Him_Wrong_1933.0.jpg",
    "The Grace Card": "posters/The_Grace_Card_2011.0.jpg",
    "Children of Heaven": "posters/Children_of_Heaven_1997.0.jpg",
    "Sweet Sweetback's Baadasssss Song": "posters/Sweet_Sweetbacks_Baadasssss_Song_1971.0.jpg",
    "Tadpole": "posters/Tadpole_2002.0.jpg",
    "Once": "posters/Once_2007.0.jpg",
    "Roger & Me": "posters/Roger_&_Me_1989.0.jpg",
    "Your Sister's Sister": "posters/Your_Sisters_Sister_2011.0.jpg",
    "The Birth of a Nation": "posters/The_Birth_of_a_Nation_2016.0.jpg",
    "The Signal": "posters/The_Signal_2014.0.jpg",
    "El Mariachi": "posters/El_Mariachi_1992.0.jpg"
  }
  return titleToPictureMap[title] || "missing";
}

function movieToSlide(movie) {
  return `
      <div class="movie-slide"
           style="background-image:url('${titleToPicture(movie.title)}')">
        <div class="movie-gradient"></div>
        <div class="movie-overlay">
          <h3 class="movie-title">${movie.title}</h3>
          <div class="movie-meta">
            <span>${movie.genre}</span>
            <span>·</span>
            <span>${movie.year}</span>
          </div>
          <div class="movie-score">⭐ ${movie.vote_average}</div>
          <div class="movie-cash">💰 Budget $${(movie.budget / 1e6).toFixed(1)}M Revenue $${(movie.revenue / 1e6).toFixed(1)}M</div>
        </div>
      </div>
  `;
}


const swiper = new Swiper(".swiper", {
  effect: 'coverflow', // 使用coverflow实现3D效果
  grabCursor: true, // 显示抓取光标
  centeredSlides: true, // 居中对齐
  slidesPerView: 'auto',
  spaceBetween: 40, // 幻灯片间距
  loop: true, // 循环模式
  speed: 600, // 切换速度
  watchSlidesProgress: true, // 监听幻灯片进度变化

  coverflowEffect: {
    rotate: 20,
    depth: 250,
    stretch: 0,
    modifier: 1,
    slideShadows: false,
  },

  virtual: {
    slides: rawData.map(movieToSlide)
  }
});

function startFastSpin() {
  if (swiper._spinning) return;
  swiper._spinning = true;

  swiper.allowSlideNext = false;
  swiper.allowSlidePrev = false;

  const wrapper = swiper.wrapperEl;
  let velocity = 100; // px per frame (tune this)

  wrapper.style.transitionDuration = "0ms";

  function spin() {
    if (!swiper._spinning) return;

    swiper.setTranslate(swiper.getTranslate() - velocity);
    swiper.updateActiveIndex();
    swiper.updateSlidesClasses();

    swiper._spinRAF = requestAnimationFrame(spin);
  }

  swiper._spinRAF = requestAnimationFrame(spin);
}
function stopFastSpin() {
  swiper._spinning = false;

  cancelAnimationFrame(swiper._spinRAF);

  swiper.wrapperEl.style.transitionDuration = "";

  swiper.allowSlideNext = true;
  swiper.allowSlidePrev = true;
}
const filled = new Set();

function ensureMovieLoaded(targetIndex) {
  requestAnimationFrame(() => {
    const total = rawData.length;

    // Load a full safe window for loop
    const start = targetIndex;
    const end = targetIndex + total;

    for (let i = start; i < end; i++) {
      const real = i % total;

      if (filled.has(real)) continue;

      swiper.virtual.slides[real] = movieToSlide(rawData[real]);
      filled.add(real);
    }

    swiper.virtual.update(false);
  });
}

function reelSeekTo(index) {
  const current = swiper.realIndex;
  const distance = Math.abs(index - current);

  const speed = Math.min(1200, 300 + distance * 60);

  swiper.slideToLoop(index, speed, true);
}

function focusMovie(title) {
  const targetIndex = rawData.findIndex(m => m.title === title);
  if (targetIndex === -1) return;

  // Prevent user + swiper interference
  swiper.allowSlideNext = false;
  swiper.allowSlidePrev = false;

  startFastSpin();

  requestAnimationFrame(() => {
    ensureMovieLoaded(targetIndex);

    // Force Swiper to settle AFTER virtual update
    swiper.updateSlides();
    swiper.updateProgress();
    swiper.updateSlidesClasses();

    stopFastSpin();

    requestAnimationFrame(() => {
      reelSeekTo(targetIndex);

      // Re-enable interaction AFTER animation
      setTimeout(() => {
        swiper.allowSlideNext = true;
        swiper.allowSlidePrev = true;
      }, swiper.params.speed);
    });
  });
}


// 1. 获取全局唯一的 genre 列表并排序，确保 domain 锁定
const allGenres = Array.from(new Set(rawData.map(d => d.genre))).sort();

// 2. 定义全局色阶 (Tableau10 + Set3 扩展)
const genreColorScale = d3.scaleOrdinal()
  .domain(allGenres)
  .range(d3.schemeTableau10.concat(d3.schemeSet3).slice(0, allGenres.length));

// ==========================================
// 2. 初始化逻辑 (模拟之前的 d3.json 加载)
// ==========================================
function initCharts() {
  console.log("正在初始化...");
  let data = rawData;

  // startFastSpin();
  // 类型转换
  data.forEach(d => {
    d.budget = +d.budget;
    d.revenue = +d.revenue;
    d.vote_average = +d.vote_average;
    d.year = +d.year;
  });

  // 过滤异常值
  data = data.filter(d => d.budget > 10000 && d.revenue > 10000);

  // 绘制左图右例的散点图
  drawScatterPlotWithLegend(data);
  // 绘制原始版本的河流图
  drawStreamGraph(data);
  drawRoiTrendLineChart(data);
  setupSearch();
}
// 立即运行初始化
initCharts();

// ==========================================
// 核心图表：散点图 + 交互式球形图例
// ==========================================
function drawScatterPlotWithLegend(data) {
  const chartContainer = document.getElementById("scatter-chart-area");
  const legendContainer = d3.select("#scatter-legend-area");

  // 清空
  d3.select("#scatter-chart-area").selectAll("*").remove();
  legendContainer.selectAll("*").remove();

  const containerWidth = chartContainer.clientWidth || 800;
  const containerHeight = 600;
  const width = containerWidth - margin.left - margin.right;
  const height = containerHeight - margin.top - margin.bottom;

  // --- A. 左侧：绘制散点图 ---
  const svgRoot = d3.select("#scatter-chart-area")
    .append("svg")
    .attr("width", containerWidth)
    .attr("height", containerHeight);

  const svg = svgRoot.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const tooltip = d3.select("body").selectAll(".tooltip")
    .data([1]).join("div")
    .attr("class", "tooltip");

  // 1) 计算带有缓冲区的 Min/Max
  const xMin = d3.min(data, d => d.budget);
  const xMax = d3.max(data, d => d.budget);
  const yMin = d3.min(data, d => d.revenue);
  const yMax = d3.max(data, d => d.revenue);

  // X/Y：Log Scale
  const x = d3.scaleLog()
    .domain([xMin * 0.8, xMax * 1.5])
    .range([0, width]);

  const y = d3.scaleLog()
    .domain([yMin * 0.8, yMax * 1.5])
    .range([height, 0]);

  // 颜色比例尺与统计数据
  const genreCounts = d3.rollup(data, v => v.length, d => d.genre);
  const color = genreColorScale;

  // 点大小
  const r = d3.scaleLinear().domain([0, 10]).range([2, 6]);

  // clip
  svg.append("defs").append("clipPath")
    .attr("id", "chart-clip")
    .append("rect")
    .attr("width", width)
    .attr("height", height);

  // 坐标轴格式化
  const formatAxis = (d) => {
    if (d >= 1000000000) return (d / 1000000000) + "B";
    if (d >= 1000000) return (d / 1000000) + "M";
    if (d >= 1000) return (d / 1000) + "k";
    return d;
  };

  // 坐标轴（保留引用，便于 zoom 时更新）
  const xAxisG = svg.append("g")
    .attr("transform", `translate(0, ${height})`)
    .call(d3.axisBottom(x).ticks(10, formatAxis));

  const yAxisG = svg.append("g")
    .call(d3.axisLeft(y).ticks(10, formatAxis).tickSizeOuter(0));

  // 标签
  svg.append("text")
    .attr("x", width)
    .attr("y", height - 10)
    .attr("fill", "#ccc")
    .style("text-anchor", "end")
    .style("font-size", "14px")
    .text("Budget 预算 →");

  svg.append("text")
    .attr("x", -10)
    .attr("y", -20)
    .attr("fill", "#ccc")
    .style("text-anchor", "start")
    .style("font-size", "16px")
    .style("font-weight", "bold")
    .text("↑ Revenue 票房");

  // 绘制区域：所有图层都放在 clip 内，方便 zoom 一起变换
  const plotG = svg.append("g")
    .attr("clip-path", "url(#chart-clip)");

  // ===== 第四点：密度层 / 聚合层 =====
  const densityG = plotG.append("g")
    .attr("class", "density-layer")
    .style("display", "none");

  const binnedG = plotG.append("g")
    .attr("class", "binned-layer")
    .style("display", "none");

  // 4A) 密度等高线（d3.contourDensity）
  const density = d3.contourDensity()
    .x(d => x(d.budget))
    .y(d => y(d.revenue))
    .size([width, height])
    .bandwidth(25)(data);

  const maxDensity = d3.max(density, d => d.value) || 1;
  const densityOpacity = d3.scaleLinear().domain([0, maxDensity]).range([0.02, 0.22]);

  densityG.selectAll("path")
    .data(density)
    .join("path")
    .attr("d", d3.geoPath())
    .attr("fill", "#ffcc00")
    .attr("fill-opacity", d => densityOpacity(d.value))
    .attr("stroke", "none");

  // 4B) 网格聚合（像素 bin）
  const binSize = 10; // 越小越细腻，越大越“块状”
  const binMap = new Map();
  data.forEach(d => {
    const xi = Math.floor(x(d.budget) / binSize);
    const yi = Math.floor(y(d.revenue) / binSize);
    const key = xi + "|" + yi;
    binMap.set(key, (binMap.get(key) || 0) + 1);
  });
  const bins = Array.from(binMap, ([key, count]) => {
    const [xi, yi] = key.split("|").map(Number);
    return { xi, yi, count };
  });
  const maxCount = d3.max(bins, d => d.count) || 1;
  const binOpacity = d3.scaleSqrt().domain([1, maxCount]).range([0.02, 0.35]);

  binnedG.selectAll("rect")
    .data(bins)
    .join("rect")
    .attr("x", d => d.xi * binSize)
    .attr("y", d => d.yi * binSize)
    .attr("width", binSize)
    .attr("height", binSize)
    .attr("fill", "#ffffff")
    .attr("opacity", d => binOpacity(d.count));

  // ===== 绘制散点 =====
  const circles = plotG.selectAll("circle")
    .data(data)
    .join("circle")
    .attr("class", "scatter-circle")
    .attr("cx", d => x(d.budget))
    .attr("cy", d => y(d.revenue))
    .attr("r", d => r(d.vote_average))
    .style("fill", d => color(d.genre))
    .style("opacity", 0.5)
    .style("stroke", "#000")
    .style("stroke-width", 0.3);

  // ===== 第三点：缩放/平移（zoom + pan）=====
  let currentTransform = d3.zoomIdentity;

  const zoom = d3.zoom()
    .scaleExtent([1, 12])
    // 仅在：滚轮缩放、Shift+拖拽平移（避免影响普通 hover）
    .filter((event) => {
      const isWheel = event.type === "wheel";
      const isPan = event.type === "mousedown" && event.shiftKey;
      const isTouch = event.type && event.type.startsWith("touch");
      return isWheel || isPan || isTouch;
    })
    .on("zoom", (event) => {
      currentTransform = event.transform;

      // 1) 让所有绘图层一起移动/缩放
      plotG.attr("transform", currentTransform);

      // 2) 轴使用 rescaleX / rescaleY 更新刻度
      const zx = currentTransform.rescaleX(x);
      const zy = currentTransform.rescaleY(y);
      xAxisG.call(d3.axisBottom(zx).ticks(10, formatAxis));
      yAxisG.call(d3.axisLeft(zy).ticks(10, formatAxis).tickSizeOuter(0));

      // 3) 抵消缩放带来的“点变大”
      circles
        .attr("r", d => r(d.vote_average) / currentTransform.k)
        .style("stroke-width", 0.3 / currentTransform.k);
    });

  svgRoot.call(zoom);

  // 双击重置（因为我们 filter 里没放开 dblclick）
  svgRoot.on("dblclick", () => {
    svgRoot.transition().duration(250).call(zoom.transform, d3.zoomIdentity);
  });

  // ===== 交互：Tooltip =====
  circles.on("mouseover", function (event, d) {
    if (globalState.selectedGenres.size > 0 && !globalState.selectedGenres.has(d.genre)) return;

    focusMovie(d.title)
    d3.select(this)
      .raise()
      .transition().duration(100)

      .style("opacity", 5)
      .style("stroke", "#fff")
      .style("stroke-width", 0.8 / currentTransform.k);

    tooltip.style("opacity", 1)
      .html(`
                   <strong>${d.title}</strong> (${d.year})<br/>
                   <span style="color:${color(d.genre)}">●</span> ${d.genre}<br/>
                   Budget: $${d3.format(",.0f")(d.budget)}<br/>
                   Revenue: $${d3.format(",.0f")(d.revenue)}<br/>
                   Rating: ${d.vote_average}
               `);
  })
    .on("mousemove", function (event) {
      const tWidth = 200;
      let left = event.pageX + 15;
      if (left + tWidth > window.innerWidth) left = event.pageX - tWidth - 15;
      tooltip.style("left", left + "px").style("top", (event.pageY - 28) + "px");
    })
    .on("mouseleave", function (event, d) {
      if (globalState.selectedGenres.size > 0 && !globalState.selectedGenres.has(d.genre)) return;
      const targetOpacity = globalState.selectedGenres.has(d.genre) ? 1 : 0.5;
      d3.select(this)
        .transition().duration(200)
        .style("opacity", targetOpacity)
        .attr("r", r(d.vote_average) / currentTransform.k)
        .style("stroke", "#000")
        .style("stroke-width", 0.3 / currentTransform.k)
        .attr("fill", d => genreColorScale(d.genre)); // 确保使用全局色阶
      tooltip.style("opacity", 0);
    }).on("click", function (event, d) {
      const swiper_container = document.querySelector(".swiper-container");
      swiper_container.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      // focusMovie(d.title);
    });;

  // ===== 视图切换（散点 / 密度 / 聚合）=====
  const viewSelect = document.getElementById("scatter-view");
  const resetBtn = document.getElementById("reset-zoom");

  function applyView(mode) {
    const hasSearch = ((document.getElementById("search-input")?.value) || "").trim().length > 0;

    // 默认：全隐藏
    densityG.style("display", "none");
    binnedG.style("display", "none");
    circles.style("display", null).style("pointer-events", "all");

    if (mode === "density_points") {
      densityG.style("display", null);
      if (globalState.selectedGenres.size === 0 && !hasSearch) circles.style("opacity", 0.22);
    } else if (mode === "density_only") {
      densityG.style("display", null);
      circles.style("display", "none").style("pointer-events", "none");
    } else if (mode === "binned_only") {
      binnedG.style("display", null);
      circles.style("display", "none").style("pointer-events", "none");
    } else {
      if (globalState.selectedGenres.size === 0 && !hasSearch) circles.style("opacity", 0.5);
    }
  }

  if (viewSelect) {
    applyView(viewSelect.value || "points");
    viewSelect.onchange = () => applyView(viewSelect.value);
  }

  if (resetBtn) {
    resetBtn.onclick = () => {
      svgRoot.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    };
  }

  // --- B. 右侧：绘制交互式球形图例 ---
  const genreStatsData = Array.from(genreCounts, ([key, count]) => {
    const movies = data.filter(d => d.genre === key);
    const avgVote = d3.mean(movies, d => d.vote_average);
    return { genre: key, count: count, avgVote: avgVote };
  }).sort((a, b) => b.count - a.count);

  const legendRScale = d3.scaleSqrt()
    .domain([0, d3.max(genreStatsData, d => d.count)])
    .range([5, 15]);

  const items = legendContainer.selectAll(".legend-item")
    .data(genreStatsData)
    .join("div")
    .attr("class", "legend-item");

  items.each(function (d) {
    const item = d3.select(this);
    const iconSvg = item.append("svg")
      .attr("width", 34)
      .attr("height", 34)
      .style("margin-right", "8px");

    iconSvg.append("circle")
      .attr("cx", 17)
      .attr("cy", 17)
      .attr("r", legendRScale(d.count))
      .attr("fill", genreColorScale(d.genre)) // 使用全局色阶
      .attr("stroke", "#333");

    const textDiv = item.append("div").attr("class", "legend-text");
    textDiv.append("span")
      .style("font-weight", "bold")
      .style("color", "#ddd")
      .text(d.genre);

    textDiv.append("span")
      .attr("class", "legend-stats")
      .text(` Avg: ${d.avgVote.toFixed(1)} ★ | Count: ${d.count}`);
  });

  // 点击联动 (使用全局状态)
  items.on("click", function (event, d) {
    toggleGenreSelection(d.genre);
  });
}

// ==========================================
// 图表 3：河流图 (原样保留)
// ==========================================
function drawStreamGraph(data) {
  // 1. 布局调整：大幅增加 right margin，为图例腾出专用空间
  const sMargin = { top: 40, right: 160, bottom: 30, left: 50 };

  const chartContainer = document.getElementById("chart-3");
  const containerWidth = chartContainer ? chartContainer.clientWidth : 1100;
  const sWidth = containerWidth - sMargin.left - sMargin.right;
  const sHeight = 420 - sMargin.top - sMargin.bottom;

  const container = d3.select("#chart-3");
  container.selectAll("*").remove();

  const svg = container.append("svg")
    .attr("width", sWidth + sMargin.left + sMargin.right)
    .attr("height", sHeight + sMargin.top + sMargin.bottom)
    .append("g")
    .attr("transform", `translate(${sMargin.left},${sMargin.top})`);

  // 标题：居中显示在绘图区上方
  svg.append("text")
    .attr("x", sWidth / 2)
    .attr("y", -15)
    .attr("text-anchor", "middle")
    .style("fill", "#e0e0e0")
    .style("font-size", "16px")
    .style("font-weight", "bold")
    .style("text-shadow", "0 2px 4px rgba(0,0,0,0.8)")
    .text("The River of Cinema: 电影类型演变趋势");

  // 2. 数据预处理
  const genreCounts = d3.rollup(data, v => v.length, d => d.genre);
  let topGenres = Array.from(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 12).map(d => d[0]);

  const genreRatings = new Map();
  topGenres.forEach(g => {
    const moviesOfGenre = data.filter(d => d.genre === g);
    const avg = d3.mean(moviesOfGenre, d => d.vote_average);
    genreRatings.set(g, avg);
  });
  // 排序：让颜色分布更有逻辑（高分在中间或一侧）
  topGenres.sort((a, b) => genreRatings.get(a) - genreRatings.get(b));

  const years = Array.from(new Set(data.map(d => d.year)))
    .filter(y => y >= 1980 && y <= 2016)
    .sort((a, b) => a - b);

  // 构建堆叠数据
  const stackData = years.map(year => {
    const obj = { year: year };
    topGenres.forEach(g => obj[g] = 0);
    data.filter(d => d.year === year).forEach(d => {
      if (topGenres.includes(d.genre)) obj[d.genre]++;
    });
    return obj;
  });

  // 3. 堆叠生成
  const stackedData = d3.stack()
    .keys(topGenres)
    .offset(d3.stackOffsetSilhouette)
    .order(d3.stackOrderNone)
    (stackData);

  // 4. 比例尺
  const x = d3.scaleLinear()
    .domain(d3.extent(years))
    .range([0, sWidth]);

  const yMin = d3.min(stackedData, layer => d3.min(layer, d => d[0]));
  const yMax = d3.max(stackedData, layer => d3.max(layer, d => d[1]));
  const y = d3.scaleLinear()
    .domain([yMin, yMax])
    .range([sHeight, 0]);

  const colorScale = genreColorScale; // 统一使用全局色阶

  const area = d3.area()
    .x(d => x(d.data.year))
    .y0(d => y(d[0]))
    .y1(d => y(d[1]))
    .curve(d3.curveBasis);

  // 5. 绘制河流
  const riverG = svg.append("g");

  riverG.selectAll("path")
    .data(stackedData)
    .join("path")
    .attr("class", "river-path")
    .style("fill", d => colorScale(d.key))
    .attr("d", area)
    .style("opacity", 0.9)
    .attr("stroke", "rgba(0,0,0,0.3)")
    .attr("stroke-width", 0.5);

  // 6. 坐标轴
  svg.append("g")
    .attr("transform", `translate(0, ${sHeight + 5})`)
    .call(d3.axisBottom(x).tickFormat(d3.format("d")).ticks(years.length / 5).tickSize(0).tickPadding(10))
    .call(g => g.select(".domain").remove())
    .selectAll("text")
    .style("fill", "#888")
    .style("font-size", "12px");

  // === 7. 图例 (移至右侧 margin 区域) ===
  // 位置：sWidth + 20 (即绘图区右侧)
  const legendG = svg.append("g")
    .attr("class", "stream-legend")
    .attr("transform", `translate(${sWidth + 20}, 40)`);

  // 添加 "Legend" 标题
  legendG.append("text")
    .attr("x", 0)
    .attr("y", -10)
    .text("Genres")
    .style("fill", "#888")
    .style("font-size", "11px")
    .style("font-weight", "bold")
    .style("text-transform", "uppercase");

  const legendItems = legendG.selectAll(".legend-item")
    .data([...topGenres].reverse())
    .join("g")
    .attr("class", "legend-item")
    .attr("transform", (d, i) => `translate(0, ${i * 20})`) // 增加间距
    .style("cursor", "pointer");

  // 图例色块
  legendItems.append("rect")
    .attr("width", 12)
    .attr("height", 12)
    .attr("rx", 2)
    .attr("fill", d => colorScale(d));

  // 图例文字
  legendItems.append("text")
    .attr("x", 18)
    .attr("y", 10)
    .text(d => d)
    .style("fill", "#aaa")
    .style("font-size", "12px")
    .style("font-family", "sans-serif");

  // 图例交互：鼠标悬停高亮
  legendItems.on("mouseenter", function (event, genre) {
    riverG.selectAll(".river-path")
      .transition().duration(100)
      .style("opacity", d => d.key === genre ? 1 : 0.2)
      .attr("stroke", d => d.key === genre ? "#fff" : "rgba(0,0,0,0.1)")
      .attr("stroke-width", d => d.key === genre ? 1.5 : 0);

    d3.select(this).select("text").style("fill", "#fff").style("font-weight", "bold");
    d3.select(this).select("rect").style("stroke", "#fff").style("stroke-width", 1.5);
  }).on("mouseleave", function () {
    riverG.selectAll(".river-path")
      .transition().duration(200)
      .style("opacity", 0.9)
      .attr("stroke", "rgba(0,0,0,0.3)")
      .attr("stroke-width", 0.5);

    d3.select(this).select("text").style("fill", "#aaa").style("font-weight", "normal");
    d3.select(this).select("rect").style("stroke", "none");
  }).on("click", function (event, genre) {
    toggleGenreSelection(genre);
  });

  // 8. 交互层 (辅助线 + Tooltip)
  const verticalLine = svg.append("line")
    .attr("y1", 0)
    .attr("y2", sHeight)
    .style("stroke", "rgba(255, 255, 255, 0.5)")
    .style("stroke-width", 1)
    .style("stroke-dasharray", "3,3")
    .style("opacity", 0)
    .style("pointer-events", "none");

  const tooltip = d3.select(".tooltip");

  svg.append("rect")
    .attr("width", sWidth)
    .attr("height", sHeight)
    .style("fill", "transparent")
    .style("cursor", "crosshair")
    .on("mousemove", function (event) {
      const [mx, my] = d3.pointer(event);

      // --- A. 计算年份 ---
      const yearVal = x.invert(mx);
      const idx = d3.bisectCenter(years, yearVal);
      const clampedYear = years[idx];

      // --- B. 计算当前悬浮的类型 ---
      let activeGenre = null;
      for (const layer of stackedData) {
        const dataPoint = layer[idx];
        if (!dataPoint) continue;

        const pxY0 = y(dataPoint[0]);
        const pxY1 = y(dataPoint[1]);
        if (my >= Math.min(pxY0, pxY1) && my <= Math.max(pxY0, pxY1)) {
          activeGenre = layer.key;
          break;
        }
      }

      // --- C. 高亮视觉效果 ---
      if (activeGenre) {
        riverG.selectAll(".river-path")
          .transition().duration(50)
          .style("opacity", d => d.key === activeGenre ? 1 : 0.2)
          .attr("stroke", d => d.key === activeGenre ? "#fff" : "rgba(0,0,0,0.1)")
          .attr("stroke-width", d => d.key === activeGenre ? 1.5 : 0);

        legendItems.select("text")
          .style("fill", d => d === activeGenre ? "#fff" : "#aaa")
          .style("font-weight", d => d === activeGenre ? "bold" : "normal");
        legendItems.select("rect")
          .style("stroke", d => d === activeGenre ? "#fff" : "none");
      } else {
        riverG.selectAll(".river-path")
          .transition().duration(50)
          .style("opacity", 0.9)
          .attr("stroke", "rgba(0,0,0,0.3)")
          .attr("stroke-width", 0.5);

        legendItems.select("text").style("fill", "#aaa").style("font-weight", "normal");
        legendItems.select("rect").style("stroke", "none");
      }

      // --- D. 移动辅助线 & Tooltip ---
      verticalLine
        .attr("x1", x(clampedYear))
        .attr("x2", x(clampedYear))
        .style("opacity", 1);

      const yearData = stackData[idx];
      if (!yearData) return;

      const currentYearGenres = topGenres.map(g => ({
        genre: g,
        count: yearData[g] || 0
      })).sort((a, b) => b.count - a.count);

      let tooltipHtml = `<div style="font-weight:bold; margin-bottom:6px; border-bottom:1px solid #555; padding-bottom:4px;">${clampedYear} Summary</div>`;

      currentYearGenres.slice(0, 6).forEach(d => {
        if (d.count > 0) {
          const color = colorScale(d.genre);
          const isHovered = (d.genre === activeGenre);
          const bgStyle = isHovered ? "background:rgba(255,255,255,0.15); border-radius:4px;" : "";
          const textStyle = isHovered ? "color:#ffcc00; font-weight:bold;" : "color:#fff;";

          tooltipHtml += `
                        <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px; padding:2px 4px; ${bgStyle}">
                            <span style="display:flex; align-items:center; ${textStyle}">
                                <span style="width:8px; height:8px; background:${color}; display:inline-block; margin-right:6px; border-radius:50%; border:1px solid rgba(0,0,0,0.3)"></span>
                                ${d.genre} ${isHovered ? "👈" : ""}
                            </span>
                            <span style="font-weight:bold; margin-left:12px;">${d.count}</span>
                        </div>
                    `;
        }
      });

      tooltip.style("opacity", 1)
        .html(tooltipHtml)
        .style("left", (event.pageX + 20) + "px")
        .style("top", (event.pageY - 20) + "px");
    })
    .on("mouseleave", function () {
      riverG.selectAll(".river-path")
        .transition().duration(200)
        .style("opacity", 0.9)
        .attr("stroke", "rgba(0,0,0,0.3)")
        .attr("stroke-width", 0.5);

      legendItems.select("text").style("fill", "#aaa").style("font-weight", "normal");
      legendItems.select("rect").style("stroke", "none");

      verticalLine.style("opacity", 0);
      tooltip.style("opacity", 0);
    });
}
// ==========================================
// 搜索功能
// ==========================================
function setupSearch() {
  const input = d3.select("#search-input");

  function performSearch() {
    const term = input.property("value").trim().toLowerCase();
    if (!term) {
      // 重置
      input.property("value", "");
      globalState.selectedGenres.clear();
      updateGlobalLinkage();
      return;
    }

    // 搜索逻辑：忽略图例筛选，只看搜索词
    globalState.selectedGenres.clear();
    d3.selectAll(".legend-item").style("opacity", 0.3); // 图例变暗

    d3.selectAll(".scatter-circle")
      .transition().duration(500)
      .style("opacity", d => d.title.toLowerCase().includes(term) ? 1 : 0.05)
      .style("stroke", d => d.title.toLowerCase().includes(term) ? "#fff" : "none")
      .style("pointer-events", d => d.title.toLowerCase().includes(term) ? "all" : "none");

    // 同时淡出其他图表
    d3.selectAll(".roi-line-path").transition().duration(400).style("opacity", 0.1);
    d3.selectAll(".river-path").transition().duration(400).style("opacity", 0.1);
    d3.select("#radar-section").style("display", "none");
  }

  d3.select("#search-btn").on("click", performSearch);
  d3.select("#reset-btn").on("click", () => {
    input.property("value", "");
    performSearch();
  });
}

// ==========================================
// 图表 4（替换旭日图）：ROI 趋势折线图 (ROI Trend Lines)
// 交互：预算档位筛选、均值/中位数切换、线条开关图例、Hover 对比、Brush 选区统计
// ==========================================
function drawRoiTrendLineChart(data) {
  window.__roiLineData = data;

  const wrap = document.getElementById("sunburst-container");
  const host = wrap ? wrap.parentElement : document.body;

  // === 布局：图表 + 右侧面板（复用之前的 sunburst-layout / sunburst-legend）===
  let layout = document.getElementById("sunburst-layout");
  if (!layout && wrap && host) {
    layout = document.createElement("div");
    layout.id = "sunburst-layout";
    layout.style.display = "flex";
    layout.style.justifyContent = "center";
    layout.style.alignItems = "stretch";
    layout.style.gap = "18px";
    layout.style.flexWrap = "nowrap";
    layout.style.overflowX = "auto";
    layout.style.marginTop = "8px";
    host.insertBefore(layout, wrap);
    layout.appendChild(wrap);
  }

  let panel = document.getElementById("sunburst-legend");
  if (!panel && layout) {
    panel = document.createElement("div");
    panel.id = "sunburst-legend";
    panel.style.width = "320px";
    panel.style.maxHeight = "520px";
    panel.style.overflow = "auto";
    panel.style.padding = "12px 12px";
    panel.style.border = "1px solid #333";
    panel.style.borderRadius = "12px";
    panel.style.background = "rgba(0,0,0,0.25)";
    panel.style.color = "#ddd";
    panel.style.fontSize = "12px";
    panel.style.lineHeight = "1.35";
    panel.style.boxShadow = "0 4px 10px rgba(0,0,0,0.25)";
    layout.appendChild(panel);
  }

  // === 尺寸：图表 + 控件并排（不换行），并把画布控制在可读范围 ===
  const container = d3.select("#chart-sunburst");
  container.selectAll("*").remove();

  const panelW = panel ? panel.getBoundingClientRect().width : 320;
  const gap = 18;
  const hostW = layout ? layout.getBoundingClientRect().width : (wrap ? wrap.getBoundingClientRect().width : 760);
  // 留出一些边距，避免刚好顶满导致面板掉到下一行
  const availW = Math.max(520, hostW - panelW - gap - 40);

  const maxW = 860;
  const maxH = 460;
  const width = Math.max(520, Math.min(maxW, availW));
  const height = Math.max(360, Math.min(maxH, Math.round(width * 0.56)));

  if (wrap) {
    wrap.style.flex = "0 0 auto";
    wrap.style.width = `${width}px`;
    wrap.style.height = `${height}px`;
    wrap.style.maxWidth = `${width}px`;
    wrap.style.margin = "0";
    wrap.style.position = "relative";
  }
  if (panel) {
    panel.style.flex = "0 0 320px";
    panel.style.alignSelf = "stretch";
    panel.style.maxHeight = `${height}px`;
    panel.style.overflow = "auto";
  }

  container.style("width", "100%").style("height", "100%").style("overflow", "visible");

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height)
    .style("display", "block")
    .style("overflow", "visible");

  const margin = { top: 24, right: 18, bottom: 42, left: 62 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  // === 复用中心 overlay（如果存在）作为标题/状态 ===
  const titleEl = d3.select("#sb-title");
  const statEl = d3.select("#sb-stats");

  // --------------------------
  // 1) 预处理：decade / roi / budgetTier
  // --------------------------
  const majorGenres = ["Drama", "Comedy", "Action", "Adventure", "Horror", "Thriller", "Science Fiction", "Romance"];

  const getDecade = (year) => {
    const y = +year;
    if (!Number.isFinite(y)) return null;
    return Math.floor(y / 10) * 10;
  };

  const budgetTierKey = (budget) => {
    const b = +budget;
    if (!Number.isFinite(b) || b <= 0) return "Unknown";
    if (b < 1e6) return "Micro";
    if (b < 1e7) return "Low";
    if (b < 5e7) return "Mid";
    if (b < 1e8) return "High";
    return "Blockbuster";
  };

  const tierMeta = [
    { key: "All", label: "All Budgets" },
    { key: "Micro", label: "Micro (<$1M)" },
    { key: "Low", label: "Low (<$10M)" },
    { key: "Mid", label: "Mid ($10M–$50M)" },
    { key: "High", label: "High ($50M–$100M)" },
    { key: "Blockbuster", label: "Blockbuster (≥$100M)" },
  ];

  // 过滤：只保留主类型（和你前面一致），并计算 roi
  const rows = data
    .filter(d => majorGenres.includes(d.genre))
    .map(d => {
      const dec = getDecade(d.year);
      const b = +d.budget;
      const r = +d.revenue;
      const roi = (Number.isFinite(b) && b > 0 && Number.isFinite(r)) ? (r / b) : null;
      return {
        ...d,
        decade: dec,
        roi,
        tier: budgetTierKey(b)
      };
    })
    .filter(d => d.decade !== null && d.roi !== null && d.roi > 0 && (+d.year <= 2015));

  const decades = Array.from(new Set(rows.map(d => d.decade))).sort((a, b) => a - b);
  const decadeMin = decades[0] ?? 1980;
  const decadeMax = decades[decades.length - 1] ?? 2020;

  // --------------------------
  // 2) 控件状态
  // --------------------------
  const state = window.__roiLineState || {
    tier: "All",
    agg: "median",   // "mean" | "median"
    yScale: "log",   // "linear" | "log"
    smooth: true,
    visible: new Set(majorGenres), // 可视的 genre
    brushed: null,   // [x0, x1] in decades
    hoveredDecade: null,
    hoveredGenre: null,
    mouseY: null,
    lastClient: null
  };
  window.__roiLineState = state;

  // ensure new hover fields exist (backward compatible)
  if (state.hoveredGenre === undefined) state.hoveredGenre = null;
  if (state.mouseY === undefined) state.mouseY = null;
  if (state.lastClient === undefined) state.lastClient = null;


  // --------------------------
  // 3) UI：右侧面板（筛选 + 图例）
  // --------------------------
  function el(tag, cssText, text) {
    const n = document.createElement(tag);
    if (cssText) n.style.cssText = cssText;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function buildPanel() {
    if (!panel) return;

    panel.innerHTML = "";

    const header = el("div", "display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px;");
    header.appendChild(el("div", "font-weight:800;font-size:13px;", "ROI Trend Controls"));
    header.appendChild(el("div", "color:#aaa;font-size:11px;", "Decade × Genre"));
    panel.appendChild(header);

    const controlBox = el("div", "display:grid;gap:8px;padding:10px;border:1px solid rgba(255,255,255,0.08);border-radius:10px;background:rgba(255,255,255,0.03);");
    // Tier select
    const row1 = el("div", "display:grid;grid-template-columns:92px 1fr;align-items:center;gap:10px;");
    row1.appendChild(el("div", "color:#bbb;", "Budget:"));
    const selTier = el("select", "width:100%;background:#111;border:1px solid #333;color:#eee;border-radius:8px;padding:6px 8px;outline:none;");
    tierMeta.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.key;
      opt.textContent = t.label;
      if (t.key === state.tier) opt.selected = true;
      selTier.appendChild(opt);
    });
    selTier.onchange = () => { state.tier = selTier.value; state.brushed = null; render(); };
    row1.appendChild(selTier);
    controlBox.appendChild(row1);

    // Aggregation + scale
    const row2 = el("div", "display:grid;grid-template-columns:92px 1fr;align-items:center;gap:10px;");
    row2.appendChild(el("div", "color:#bbb;", "Metric:"));
    const selAgg = el("select", "width:100%;background:#111;border:1px solid #333;color:#eee;border-radius:8px;padding:6px 8px;outline:none;");
    [["median", "Median ROI"], ["mean", "Mean ROI"]].forEach(([k, lab]) => {
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = lab;
      if (k === state.agg) opt.selected = true;
      selAgg.appendChild(opt);
    });
    selAgg.onchange = () => { state.agg = selAgg.value; render(); };
    row2.appendChild(selAgg);
    controlBox.appendChild(row2);

    const row3 = el("div", "display:flex;align-items:center;justify-content:space-between;gap:10px;");
    const left = el("div", "display:flex;align-items:center;gap:8px;");
    const chkLog = document.createElement("input"); chkLog.type = "checkbox"; chkLog.checked = (state.yScale === "log");
    chkLog.onchange = () => { state.yScale = chkLog.checked ? "log" : "linear"; render(); };
    left.appendChild(chkLog);
    left.appendChild(el("span", "color:#bbb;", "Log Y"));
    row3.appendChild(left);

    const right = el("div", "display:flex;align-items:center;gap:8px;");
    const chkSmooth = document.createElement("input"); chkSmooth.type = "checkbox"; chkSmooth.checked = !!state.smooth;
    chkSmooth.onchange = () => { state.smooth = chkSmooth.checked; render(); };
    right.appendChild(chkSmooth);
    right.appendChild(el("span", "color:#bbb;", "Smooth"));
    row3.appendChild(right);
    controlBox.appendChild(row3);

    const btnRow = el("div", "display:flex;gap:8px;flex-wrap:wrap;");
    const btnAll = el("button",
      "flex:1;min-width:120px;background:#111;border:1px solid #333;color:#eee;border-radius:8px;padding:6px 8px;cursor:pointer;",
      "Show All");
    btnAll.onclick = () => { state.visible = new Set(majorGenres); render(); };
    const btnNone = el("button",
      "flex:1;min-width:120px;background:#111;border:1px solid #333;color:#eee;border-radius:8px;padding:6px 8px;cursor:pointer;",
      "Hide All");
    btnNone.onclick = () => { state.visible = new Set(); render(); };
    btnRow.appendChild(btnAll); btnRow.appendChild(btnNone);
    controlBox.appendChild(btnRow);

    panel.appendChild(controlBox);

    const tip = el("div", "color:#999;font-size:11px;margin:10px 2px 8px;", "提示：鼠标悬停查看对比；拖拽框选年代区间（Brush）。");
    panel.appendChild(tip);

    // Legend placeholder
    const legendTitle = el("div", "font-weight:700;margin:6px 2px 8px;", "Legend (click to toggle)");
    panel.appendChild(legendTitle);

    const legendList = el("div", "display:grid;gap:6px;", "");
    legendList.id = "roi-line-legend-list";
    panel.appendChild(legendList);

    // Brush summary
    const sumBox = el("div", "margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);");
    sumBox.id = "roi-line-summary";
    panel.appendChild(sumBox);
  }

  // --------------------------
  // 4) 数据聚合：按 decade + genre（受 budget tier 影响）
  // --------------------------
  function aggregate() {
    const filtered = (state.tier === "All") ? rows : rows.filter(d => d.tier === state.tier);

    // rollups: genre -> decade -> stats
    const by = d3.rollups(
      filtered,
      v => {
        const rois = v.map(d => d.roi).filter(x => x > 0);
        const mean = d3.mean(rois);
        const median = d3.median(rois);
        const q1 = d3.quantile(rois.sort(d3.ascending), 0.25);
        const q3 = d3.quantile(rois.sort(d3.ascending), 0.75);
        return { mean, median, q1, q3, n: v.length };
      },
      d => d.genre,
      d => d.decade
    );

    const map = new Map(by.map(([g, arr]) => [g, new Map(arr)]));
    const series = majorGenres.map(g => {
      const m = map.get(g) || new Map();
      const values = decades.map(dec => {
        const s = m.get(dec);
        return s ? { decade: dec, ...s } : { decade: dec, mean: null, median: null, q1: null, q3: null, n: 0 };
      });
      return { genre: g, values };
    });

    // overall stats for legend (within filtered tier)
    const overall = d3.rollups(
      filtered,
      v => {
        const rois = v.map(d => d.roi).filter(x => x > 0);
        const mean = d3.mean(rois);
        const median = d3.median(rois);
        return { mean, median, n: v.length };
      },
      d => d.genre
    );
    const overallMap = new Map(overall);

    return { series, overallMap, filteredN: filtered.length };
  }

  // --------------------------
  // 5) 绘制
  // --------------------------
  const genreColor = genreColorScale; // 统一使用全局色阶

  // Tooltip
  const tooltip = d3.select("body").selectAll(".roi-line-tooltip")
    .data([1]).join("div")
    .attr("class", "roi-line-tooltip")
    .style("position", "fixed")
    .style("opacity", 0)
    .style("pointer-events", "none")
    .style("background", "rgba(0,0,0,0.78)")
    .style("border", "1px solid rgba(255,255,255,0.15)")
    .style("border-radius", "10px")
    .style("padding", "10px 10px")
    .style("color", "#eee")
    .style("font-size", "12px")
    .style("line-height", "1.35")
    .style("backdrop-filter", "blur(4px)")
    .style("box-shadow", "0 6px 16px rgba(0,0,0,0.35)");

  function formatDecade(d) {
    if (+d === 2010) return "2010–2015";
    return `${d}s`;
  }
  function formatRoi(v) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "–";
    if (v >= 100) return v.toFixed(0) + "×";
    if (v >= 10) return v.toFixed(1) + "×";
    return v.toFixed(2) + "×";
  }

  // Axes groups
  const gx = g.append("g").attr("transform", `translate(0,${innerH})`);
  const gy = g.append("g");

  // Clip
  g.append("defs").append("clipPath")
    .attr("id", "roi-line-clip")
    .append("rect")
    .attr("width", innerW)
    .attr("height", innerH);

  const plotG = g.append("g").attr("clip-path", "url(#roi-line-clip)");

  // Crosshair
  const vLine = plotG.append("line")
    .attr("y1", 0).attr("y2", innerH)
    .style("stroke", "rgba(255,255,255,0.25)")
    .style("stroke-width", 1)
    .style("opacity", 0);

  // Brush
  const brushG = plotG.append("g").attr("class", "roi-line-brush");

  const brush = d3.brushX()
    .extent([[0, 0], [innerW, innerH]])
    .on("end", (event) => {
      if (!event.selection) {
        state.brushed = null;
        renderSummary(null, null, null);
        render();
        return;
      }
      const [x0, x1] = event.selection;
      const d0 = xScale.invert(x0);
      const d1 = xScale.invert(x1);
      const a = Math.round(Math.min(d0, d1) / 10) * 10;
      const b = Math.round(Math.max(d0, d1) / 10) * 10;
      state.brushed = [a, b];
      renderSummary(a, b, currentAgg);
    });

  brushG.call(brush);
  bindHoverHandlers();
  // Scales (defined later because depends on aggregation)
  let xScale = d3.scaleLinear().domain([decadeMin, decadeMax]).range([0, innerW]);
  let yScale = d3.scaleLog().domain([0.2, 20]).range([innerH, 0]).nice();
  let currentAgg = "median";

  const line = d3.line()
    .defined(d => d[currentAgg] !== null && Number.isFinite(d[currentAgg]))
    .x(d => xScale(d.decade))
    .y(d => yScale(d[currentAgg]));

  const lineSmooth = d3.line()
    .defined(d => d[currentAgg] !== null && Number.isFinite(d[currentAgg]))
    .curve(d3.curveMonotoneX)
    .x(d => xScale(d.decade))
    .y(d => yScale(d[currentAgg]));

  // Dots (hover focus) group
  const dotsG = plotG.append("g");

  // Hover handlers are bound to the brush overlay so brushing still works.
  function bindHoverHandlers() {
    const ov = brushG.select(".overlay");
    if (ov.empty()) return;

    ov.style("cursor", "crosshair")
      .on("mousemove", (event) => {
        const [mx, my] = d3.pointer(event, ov.node());
        const dec = xScale.invert(mx);
        const snapped = Math.round(dec / 10) * 10;
        state.hoveredDecade = snapped;
        state.mouseY = my;
        state.lastClient = { x: event.clientX, y: event.clientY };
        const nearest = closestSeriesAt(snapped, my);
        state.hoveredGenre = nearest ? nearest.genre : null;
        vLine.attr("x1", xScale(snapped)).attr("x2", xScale(snapped)).style("opacity", 1);
        updateHover();
      })
      .on("mouseleave", () => {
        state.hoveredDecade = null;
        state.hoveredGenre = null;
        state.mouseY = null;
        state.lastClient = null;

        vLine.style("opacity", 0);
        dotsG.selectAll("*").remove();
        tooltip.style("opacity", 0);
        if (titleEl.size()) titleEl.text("ROI 趋势");
        const tierLabel = tierMeta.find(t => t.key === state.tier)?.label || state.tier;
        if (statEl.size()) statEl.text(`${tierLabel} · ${state.agg === "mean" ? "平均ROI" : "中位数ROI"} · 鼠标悬停查看对比`);
      });
  }


  function updateLegendList(series, overallMap) {
    const list = document.getElementById("roi-line-legend-list");
    if (!list) return;

    list.innerHTML = "";

    // 按整体 ROI 排序，让对比更直观
    const order = [...majorGenres].sort((a, b) => {
      const oa = overallMap.get(a);
      const ob = overallMap.get(b);
      const va = oa ? (oa[state.agg] ?? 0) : 0;
      const vb = ob ? (ob[state.agg] ?? 0) : 0;
      return vb - va;
    });

    for (const genre of order) {
      const info = overallMap.get(genre) || { mean: null, median: null, n: 0 };
      const row = document.createElement("div");
      row.style.display = "grid";
      row.style.gridTemplateColumns = "14px 1fr auto";
      row.style.alignItems = "center";
      row.style.columnGap = "8px";
      row.style.padding = "6px 8px";
      row.style.borderRadius = "10px";
      row.style.background = "rgba(255,255,255,0.03)";
      row.style.cursor = "pointer";
      row.style.opacity = state.visible.has(genre) ? "1" : "0.35";
      row.onmouseenter = () => {
        highlightGenre(genre); plotG.selectAll(".roi-ribbon")
          .transition().duration(200)
          .attr("opacity", d => d.genre === genre ? 0.25 : 0); // 只有匹配的类型显示透明度
      };
      row.onmouseleave = () => {
        // 1. 调用原有的取消高亮函数
        unhighlightGenre();

        // 2. 隐藏彩带
        plotG.selectAll(".roi-ribbon")
          .transition().duration(200)
          .attr("opacity", 0);
      };
      row.onclick = (e) => {
        // Shift：只看一个
        if (e.shiftKey) {
          state.visible = new Set([genre]);
        } else {
          if (state.visible.has(genre)) state.visible.delete(genre);
          else state.visible.add(genre);
        }
        toggleGenreSelection(genre); // 同步全局状态
        render();
      };

      const sw = document.createElement("span");
      sw.style.width = "12px";
      sw.style.height = "12px";
      sw.style.borderRadius = "3px";
      sw.style.display = "inline-block";
      sw.style.background = genreColor(genre);

      const name = document.createElement("div");
      name.style.whiteSpace = "nowrap";
      name.style.overflow = "hidden";
      name.style.textOverflow = "ellipsis";
      name.textContent = genre;

      const stat = document.createElement("div");
      stat.style.color = "#bbb";
      stat.style.fontSize = "11px";
      stat.textContent = `${formatRoi(info[state.agg])} · n=${info.n.toLocaleString()}`;

      row.appendChild(sw);
      row.appendChild(name);
      row.appendChild(stat);
      list.appendChild(row);
    }
  }

  function renderSummary(a, b, aggKey) {
    const box = document.getElementById("roi-line-summary");
    if (!box) return;
    box.innerHTML = "";

    if (!a || !b) {
      box.appendChild(el("div", "color:#aaa;font-size:11px;", "Tip: drag on the chart to select a decade range."));
      return;
    }

    box.appendChild(el("div", "font-weight:800;margin-bottom:6px;", `Selected: ${a}s – ${b}s`));

    // 计算区间内各 genre 的平均（用当前 agg 指标的均值）
    const { series } = currentAggData;
    const rank = series.map(s => {
      const vals = s.values.filter(v => v.decade >= a && v.decade <= b && v[aggKey] !== null);
      const v = d3.mean(vals, d => d[aggKey]);
      return { genre: s.genre, v: v ?? null };
    }).filter(d => d.v !== null).sort((x, y) => y.v - x.v);

    const top = rank.slice(0, 6);
    top.forEach((d, i) => {
      const row = el("div", "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 6px;border-radius:8px;background:rgba(255,255,255,0.03);margin-bottom:6px;");
      const left = el("div", "display:flex;align-items:center;gap:8px;");
      const sw = el("span", `width:10px;height:10px;border-radius:3px;background:${genreColor(d.genre)};display:inline-block;`);
      left.appendChild(sw);
      left.appendChild(el("span", "color:#eee;", `${i + 1}. ${d.genre}`));
      row.appendChild(left);
      row.appendChild(el("span", "color:#bbb;font-size:11px;", formatRoi(d.v)));
      box.appendChild(row);
    });

    box.appendChild(el("div", "color:#888;font-size:11px;margin-top:6px;", "Tip: Shift-click a legend item to isolate a line."));
  }

  function highlightGenre(genre) {
    plotG.selectAll(".roi-line-path")
      .style("opacity", d => d.genre === genre ? 1 : 0.12)
      .style("stroke-width", d => d.genre === genre ? 2.8 : 1.6);
  }
  function unhighlightGenre() {
    plotG.selectAll(".roi-line-path")
      .style("opacity", d => state.visible.has(d.genre) ? 0.95 : 0)
      .style("stroke-width", 1.9);
  }

  let currentAggData = null;



  // 找到“当前年代”下离鼠标最近的一条曲线，用于显示该曲线的详细悬浮信息
  function closestSeriesAt(decade, my) {
    if (my == null || !currentAggData) return null;
    const { series } = currentAggData;
    let best = null;
    let bestDist = Infinity;

    for (const s of series) {
      if (!state.visible.has(s.genre)) continue;
      const v = s.values.find(x => x.decade === decade);
      if (!v) continue;
      const val = v[currentAgg];
      if (val == null || !Number.isFinite(val)) continue;

      const py = yScale(val);
      const dist = Math.abs(py - my);
      if (dist < bestDist) {
        bestDist = dist;
        best = { genre: s.genre, value: val, n: v.n ?? 0, dist };
      }
    }
    // 阈值：离线太远就不认为在“指向某条线”
    return (best && bestDist <= 14) ? best : null;
  }

  function updateHover() {
    if (state.hoveredDecade == null || !currentAggData) return;

    const dec = state.hoveredDecade;
    const { series } = currentAggData;

    // 采样点：当前年代下每个类型的 ROI
    const pts = [];
    for (const s of series) {
      if (!state.visible.has(s.genre)) continue;
      const v = s.values.find(x => x.decade === dec);
      const val = v ? v[currentAgg] : null;
      if (val !== null && Number.isFinite(val)) {
        pts.push({ genre: s.genre, decade: dec, v: val, n: v?.n ?? 0 });
      }
    }
    pts.sort((a, b) => b.v - a.v);

    // 当前鼠标更接近哪条线（用于显示“这是什么类型 & ROI”）
    const hover = closestSeriesAt(dec, state.mouseY);
    state.hoveredGenre = hover ? hover.genre : null;
    plotG.selectAll(".roi-ribbon")
      .transition().duration(100) // 加个微小的过渡效果
      .attr("opacity", d => (hover && d.genre === hover.genre) ? 0.25 : 0);
    // dots
    dotsG.selectAll("*").remove();
    dotsG.selectAll("circle")
      .data(pts)
      .join("circle")
      .attr("cx", d => xScale(d.decade))
      .attr("cy", d => yScale(d.v))
      .attr("r", d => (hover && d.genre === hover.genre) ? 4.6 : 3.0)
      .attr("fill", d => genreColor(d.genre))
      .attr("stroke", "rgba(0,0,0,0.65)")
      .attr("stroke-width", 1);

    // 线条高亮：鼠标靠近哪条线就强调哪条线
    plotG.selectAll(".roi-line-path")
      .attr("stroke-width", d => (hover && d.genre === hover.genre) ? 3.2 : 1.9)
      .attr("opacity", d => {
        if (!hover) return 0.95;
        return d.genre === hover.genre ? 1.0 : 0.18;
      });

    // tooltip
    const tierLabel = tierMeta.find(t => t.key === state.tier)?.label || state.tier;
    const metricLabel = (state.agg === "mean") ? "平均 ROI" : "中位数 ROI";

    tooltip
      .style("opacity", 1)
      .html(`
                <div style="font-weight:900;font-size:13px;margin-bottom:6px;">
                    ${formatDecade(dec)} · ROI 对比
                </div>
                <div style="color:#9aa0a6;font-size:11px;margin-bottom:8px;">
                    预算：${tierLabel} · 指标：${metricLabel} · 可见曲线：${pts.length}
                </div>

                ${hover ? `
                <div style="padding:8px 10px;border:1px solid rgba(255,255,255,0.12);border-radius:10px;background:rgba(255,255,255,0.04);margin-bottom:8px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${genreColor(hover.genre)}"></span>
                        <span style="font-weight:800;color:#fff;">${hover.genre}</span>
                        <span style="margin-left:auto;color:#ddd;">${formatRoi(hover.value)}</span>
                    </div>
                    <div style="margin-top:4px;color:#aaa;font-size:11px;">
                        样本数 n=${(hover.n || 0).toLocaleString()} · 提示：把鼠标移近某条线可查看该线信息
                    </div>
                </div>` : `
                <div style="color:#888;font-size:11px;margin-bottom:8px;">
                    提示：把鼠标移近某条线，可显示该类型的 ROI 与样本数
                </div>`}

                <div style="font-weight:700;margin:6px 0 6px;color:#ddd;">该年代 Top 10：</div>
                ${pts.slice(0, 10).map(p => `
                    <div style="display:flex;align-items:center;gap:8px;line-height:1.35;margin:4px 0;">
                        <span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${genreColor(p.genre)}"></span>
                        <span style="color:#fff;min-width:96px;">${p.genre}</span>
                        <span style="margin-left:auto;color:#ddd;">${formatRoi(p.v)}</span>
                    </div>
                `).join("")}
                ${pts.length > 10 ? `<div style="color:#888;font-size:11px;margin-top:6px;">还有 ${pts.length - 10} 个类型未显示…</div>` : ""}
            `);

    // Position tooltip
    const rect = svg.node().getBoundingClientRect();
    if (state.lastClient && hover) {
      tooltip
        .style("left", (state.lastClient.x + 14) + "px")
        .style("top", (state.lastClient.y + 14) + "px");
    } else {
      tooltip
        .style("left", (rect.left + margin.left + Math.min(innerW - 10, xScale(dec) + 24)) + "px")
        .style("top", (rect.top + margin.top + 12) + "px");
    }

    if (titleEl.size()) titleEl.text(`ROI 趋势 · ${formatDecade(dec)}`);
    if (statEl.size()) statEl.text(`${tierLabel} · ${metricLabel} · 可见曲线 ${pts.length} 条`);

  }


  function renderAxes() {
    gx.call(d3.axisBottom(xScale)
      .tickValues(decades.filter(d => d % 20 === 0 || d === decadeMin || d === decadeMax))
      .tickFormat(d => formatDecade(d))
      .tickSizeOuter(0)
    );
    gx.selectAll("text").style("fill", "#bbb");
    gx.selectAll("line").style("stroke", "rgba(255,255,255,0.12)");
    gx.select(".domain").style("stroke", "rgba(255,255,255,0.18)");

    gy.call(d3.axisLeft(yScale).ticks(6, state.yScale === "log" ? "~s" : null));
    gy.selectAll("text").style("fill", "#bbb");
    gy.selectAll("line").style("stroke", "rgba(255,255,255,0.10)");
    gy.select(".domain").style("stroke", "rgba(255,255,255,0.18)");

    // axis labels
    g.selectAll(".roi-axis-label").remove();
    g.append("text")
      .attr("class", "roi-axis-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -48)
      .attr("text-anchor", "middle")
      .style("fill", "#ddd")
      .style("font-size", "12px")
      .text("ROI (Revenue / Budget, ×)");
    g.append("text")
      .attr("class", "roi-axis-label")
      .attr("x", innerW)
      .attr("y", innerH + 36)
      .attr("text-anchor", "end")
      .style("fill", "#ddd")
      .style("font-size", "12px")
      .text("年代");
  }

  function render() {
    buildPanel();
    const { series, overallMap, filteredN } = aggregate();
    currentAggData = { series, overallMap, filteredN };
    const areaGen = d3.area()
      .defined(d => d.q1 !== null && d.q3 !== null)
      .x(d => xScale(d.decade))
      .y0(d => yScale(d.q1)) // 下边界
      .y1(d => yScale(d.q3)) // 上边界
      .curve(state.smooth ? d3.curveMonotoneX : d3.curveLinear);
    // Info
    const tierLabel = tierMeta.find(t => t.key === state.tier)?.label || state.tier;
    if (titleEl.size()) titleEl.text("ROI 趋势");
    if (statEl.size()) statEl.text(`${tierLabel} · ${state.agg === "mean" ? "平均ROI" : "中位数ROI"} · n=${filteredN.toLocaleString()} 部电影`);

    // Legend list
    updateLegendList(series, overallMap);

    // Set agg
    currentAgg = state.agg;

    // y domain
    const visibleVals = [];
    for (const s of series) {
      if (!state.visible.has(s.genre)) continue;
      for (const v of s.values) {
        const val = v[currentAgg];
        if (val !== null && Number.isFinite(val)) visibleVals.push(val);
      }
    }
    let yMin = d3.min(visibleVals);
    let yMax = d3.max(visibleVals);
    if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
      yMin = 0.5; yMax = 5;
    }
    // padding
    yMin = state.yScale === "log" ? Math.max(0.01, yMin * 0.5) : 0;
    yMax = yMax * 2.5;

    if (state.yScale === "log") {
      yScale = d3.scaleLog().domain([yMin, yMax]).range([innerH, 0]); // 移除 nice() 以获得更精准的控制
    } else {
      yScale = d3.scaleLinear().domain([yMin, yMax]).range([innerH, 0]).nice();
    }
    xScale = d3.scaleLinear().domain([decadeMin, decadeMax]).range([0, innerW]);

    renderAxes();

    // lines
    const visibleSeries = series.filter(s => state.visible.has(s.genre));
    const ribbons = plotG.selectAll(".roi-ribbon")
      .data(visibleSeries, d => d.genre);

    ribbons.join(
      enter => enter.append("path")
        .attr("class", "roi-ribbon")
        .attr("fill", d => genreColor(d.genre))
        .attr("opacity", 0) // 默认不显示，避免重叠
        .style("pointer-events", "none"),
      update => update,
      exit => exit.remove()
    )
      .transition().duration(450)
      .attr("d", d => areaGen(d.values))
      // 只有在特定交互下才赋予 opacity (见下方 updateHover 修改)
      .attr("opacity", d => (state.hoveredGenre === d.genre ? 0.25 : 0));
    const paths = plotG.selectAll(".roi-line-path")
      .data(visibleSeries, d => d.genre);

    paths.join(
      enter => enter.append("path")
        .attr("class", "roi-line-path")
        .attr("fill", "none")
        .attr("stroke", d => genreColor(d.genre))
        .attr("stroke-width", 1.9)
        .attr("opacity", 0.95)
        .attr("d", d => (state.smooth ? lineSmooth(d.values) : line(d.values)))
        .style("filter", "drop-shadow(0 0 0 rgba(0,0,0,0))"),
      update => update,
      exit => exit.remove()
    )
      .transition().duration(450)
      .attr("stroke", d => genreColor(d.genre))
      .attr("d", d => (state.smooth ? lineSmooth(d.values) : line(d.values)));

    // light grid (horizontal)
    plotG.selectAll(".roi-grid").remove();
    plotG.append("g")
      .attr("class", "roi-grid")
      .call(d3.axisLeft(yScale).ticks(6).tickSize(-innerW).tickFormat(""))
      .call(g => g.selectAll("line").attr("stroke", "rgba(255,255,255,0.06)"))
      .call(g => g.select(".domain").remove());

    // Brush re-apply selection if any
    brushG.call(brush);
    // 重新绑定 hover 事件（brush overlay 会在 call(brush) 时重建）
    bindHoverHandlers();
    if (state.brushed) {
      const [a, b] = state.brushed;
      brushG.call(brush.move, [xScale(a), xScale(b)]);
      renderSummary(a, b, currentAgg);
    } else {
      renderSummary(null, null, null);
    }

    // Refresh hover if exists
    if (state.hoveredDecade != null) updateHover();
  }

  // First render
  render();

  // Resize
  if (!window.__roiLineResizeBound) {
    window.__roiLineResizeBound = true;
    window.addEventListener("resize", () => {
      const d = window.__roiLineData;
      if (d && d.length) drawRoiTrendLineChart(d);
    });
  }
}


// ==========================================
// 图表 4：投资潜力雷达图 (Radar Chart)
// ==========================================

// 缓存各维度的全局极值，用于归一化数据绘制
const radarMetricsExtent = {};

function calculateGenreMetrics(genre, data) {
  const movies = data.filter(d => d.genre === genre);
  if (!movies.length) return null;

  const maxRev = d3.max(movies, d => d.revenue) || 0;
  const avgRoi = d3.mean(movies, d => d.revenue / d.budget) || 0;
  const count = movies.length;
  const successRate = movies.filter(d => d.revenue > d.budget).length / movies.length;
  const avgVote = d3.mean(movies, d => d.vote_average) || 0;

  return {
    "收益天花板": maxRev,
    "投资回报率": avgRoi,
    "市场成熟度": count,
    "抗风险能力": successRate,
    "口碑/热度": avgVote
  };
}

function drawRadarChart(selectedGenres) {
  const container = d3.select("#chart-radar");
  container.selectAll("*").remove();

  const width = 500, height = 380;
  const margin = 55;
  const radius = Math.min(width, height) / 2 - margin;

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height)
    .append("g")
    .attr("transform", `translate(${width / 2}, ${height / 2})`);

  const axes = ["收益天花板", "投资回报率", "市场成熟度", "抗风险能力", "口碑/热度"];
  const angleSlice = (Math.PI * 2) / axes.length;

  // 1. 计算所有类型的极值进行归一化
  if (!radarMetricsExtent.initialized) {
    const allUniqueGenres = Array.from(new Set(rawData.map(d => d.genre)));
    axes.forEach(axis => {
      const vals = allUniqueGenres.map(g => {
        const m = calculateGenreMetrics(g, rawData);
        return m ? m[axis] : 0;
      });
      radarMetricsExtent[axis] = [0, d3.max(vals) * 1.05];
    });
    radarMetricsExtent.initialized = true;
  }

  // 2. 绘制轴线网格 (5层)
  const levels = 5;
  const gridG = svg.append("g").attr("class", "grid-wrapper");
  for (let j = 0; j < levels; j++) {
    const rLevel = radius * ((j + 1) / levels);
    gridG.append("circle")
      .attr("class", "radar-grid-circle")
      .attr("r", rLevel);
  }

  // 3. 绘制轴和标签
  const axesG = svg.selectAll(".axis")
    .data(axes)
    .enter().append("g")
    .attr("class", "axis");

  axesG.append("line")
    .attr("class", "radar-axis-line")
    .attr("x1", 0).attr("y1", 0)
    .attr("x2", (d, i) => radius * Math.cos(angleSlice * i - Math.PI / 2))
    .attr("y2", (d, i) => radius * Math.sin(angleSlice * i - Math.PI / 2));

  axesG.append("text")
    .attr("class", "radar-axis-label")
    .attr("x", (d, i) => (radius + 25) * Math.cos(angleSlice * i - Math.PI / 2))
    .attr("y", (d, i) => (radius + 25) * Math.sin(angleSlice * i - Math.PI / 2))
    .text(d => d);

  // 4. 准备数据轨迹
  const radarData = selectedGenres.map(genre => {
    const metrics = calculateGenreMetrics(genre, rawData);
    return {
      genre: genre,
      points: axes.map((axis, i) => {
        const extent = radarMetricsExtent[axis];
        const val = metrics[axis];
        const normalized = val / extent[1];
        return {
          axis: axis,
          value: val,
          x: radius * normalized * Math.cos(angleSlice * i - Math.PI / 2),
          y: radius * normalized * Math.sin(angleSlice * i - Math.PI / 2)
        };
      })
    };
  });

  const radarLine = d3.line()
    .x(d => d.x)
    .y(d => d.y)
    .curve(d3.curveLinearClosed);

  // 5. 绘制区域多边形
  const blobWrapper = svg.selectAll(".radar-blob")
    .data(radarData)
    .enter().append("g")
    .attr("class", "radar-blob");

  blobWrapper.append("path")
    .attr("class", "radar-area")
    .attr("d", d => radarLine(d.points))
    .style("fill", d => genreColorScale(d.genre))
    .style("stroke", d => genreColorScale(d.genre))
    .style("filter", "drop-shadow(0 0 8px rgba(0,0,0,0.5))");

  // 6. Tooltip (改为显示该类型的所有维度汇总)
  const radarTooltip = d3.select("body").selectAll(".radar-tooltip")
    .data([1]).join("div")
    .attr("class", "tooltip radar-tooltip")
    .style("min-width", "180px");

  // 为每个多边形（及其包含的点）绑定悬浮事件
  blobWrapper.on("mouseover", function (event, d) {
    // 高亮该多边形
    d3.select(this).select(".radar-area")
      .transition().duration(200)
      .style("fill-opacity", 0.7)
      .style("stroke-width", 4);

    // 放大所属的所有点
    d3.select(this).selectAll(".radar-point")
      .transition().duration(200)
      .attr("r", 7);

    // 构建汇总提示框内容
    let content = `<div style="font-weight:bold; color:${genreColorScale(d.genre)}; font-size:16px; margin-bottom:10px; border-bottom:1px solid #444; padding-bottom:5px;">${d.genre} 综合评估</div>`;
    content += `<table style="width:100%; border-collapse:collapse; color:#fff; font-size:13px;">`;

    d.points.forEach(p => {
      const formattedVal = p.axis.includes("率") || p.axis.includes("能")
        ? (p.value * 100).toFixed(1) + "%"
        : (p.axis === "口碑/热度" ? p.value.toFixed(1) + "★" : d3.format(",.2s")(p.value));

      content += `
        <tr style="height:24px;">
          <td style="color:#aaa;">${p.axis}</td>
          <td style="text-align:right; font-weight:bold; padding-left:15px;">${formattedVal}</td>
        </tr>
      `;
    });
    content += `</table>`;

    radarTooltip.style("opacity", 1).html(content);
  })
    .on("mousemove", function (event) {
      radarTooltip
        .style("left", (event.pageX + 15) + "px")
        .style("top", (event.pageY - 40) + "px");
    })
    .on("mouseleave", function (event, d) {
      // 恢复多边形样式
      d3.select(this).select(".radar-area")
        .transition().duration(200)
        .style("fill-opacity", 0.35)
        .style("stroke-width", 2.5);

      // 缩回点
      d3.select(this).selectAll(".radar-point")
        .transition().duration(200)
        .attr("r", 5);

      radarTooltip.style("opacity", 0);
    });

  // 绘制点（点击或悬浮事件由父级 blobWrapper 统一代理，这里只管绘制）
  blobWrapper.selectAll(".radar-point")
    .data(d => d.points.map(p => ({ ...p, genre: d.genre })))
    .enter().append("circle")
    .attr("class", "radar-point")
    .attr("r", 5)
    .attr("cx", d => d.x)
    .attr("cy", d => d.y)
    .style("fill", d => genreColorScale(d.genre))
    .style("stroke", "#fff")
    .style("stroke-width", 1.5)
    .style("pointer-events", "none"); // 点不阻碍父级 hover

  // 7. 动态颜色图例说明
  const legendBox = d3.select("#radar-genre-colors");
  legendBox.selectAll("*").remove();

  selectedGenres.forEach(genre => {
    const item = legendBox.append("div")
      .style("display", "flex")
      .style("align-items", "center")
      .style("gap", "12px");

    item.append("div")
      .style("width", "36px")
      .style("height", "4px")
      .style("background", genreColorScale(genre))
      .style("border-radius", "2px")
      .style("box-shadow", `0 0 8px ${genreColorScale(genre)}`);

    item.append("span")
      .style("color", "#fff")
      .style("font-weight", "600")
      .style("font-size", "14px")
      .text(genre);
  });

  // 8. 投资人指数 (Investor Index) 计算与展示
  const scoreBox = d3.select("#investor-scores");
  scoreBox.selectAll("*").remove();

  // 权重定义
  const weights = {
    "收益天花板": 0.15,
    "投资回报率": 0.35,
    "市场成熟度": 0.10,
    "抗风险能力": 0.30,
    "口碑/热度": 0.10
  };

  radarData.forEach(d => {
    // 计算加权分数 (0-100)
    let score = 0;
    d.points.forEach(p => {
      const extent = radarMetricsExtent[p.axis];
      const normalizedValue = p.value / extent[1]; // 0 到 1 之间
      score += normalizedValue * (weights[p.axis] || 0);
    });

    const finalScore = Math.round(score * 100);

    // 渲染评分卡片
    const card = scoreBox.append("div")
      .attr("class", "investor-score-card")
      .style("border-top", `4px solid ${genreColorScale(d.genre)}`);

    card.append("div")
      .attr("class", "investor-score-label")
      .text(d.genre);

    card.append("div")
      .attr("class", "investor-score-val")
      .style("color", genreColorScale(d.genre))
      .text(finalScore);

    const desc = finalScore > 70 ? "强烈推荐" : (finalScore > 40 ? "稳定观察" : "谨慎投资");
    card.append("div")
      .style("font-size", "12px")
      .style("color", "#aaa")
      .text(desc);
  });
}


