// Estudos citados nas páginas de Metodologias, Modalidades e Ferramentas.
// Citações geradas a partir do registo de cada DOI no Crossref (29/12/2026).
// Regra: só entra aqui um estudo cujo resumo foi lido, e nunca um DOI de memória.

export interface Estudo {
  citacao: string
  revista: string
  doi: string
}

export const ESTUDOS = {
  joyner2008: {
    citacao: "Joyner, M. J. & Coyle, E. F. (2008). Endurance exercise performance: the physiology of champions.",
    revista: "The Journal of Physiology, 586(1), 35–44.",
    doi: "10.1113/jphysiol.2007.143834",
  },
  seiler2010: {
    citacao: "Seiler, S. (2010). What is Best Practice for Training Intensity and Duration Distribution in Endurance Athletes?",
    revista: "International Journal of Sports Physiology and Performance, 5(3), 276–291.",
    doi: "10.1123/ijspp.5.3.276",
  },
  casado2022: {
    citacao: "Casado, A., González-Mohíno, F., González-Ravé, J. M. & Foster, C. (2022). Training Periodization, Methods, Intensity Distribution, and Volume in Highly Trained and Elite Distance Runners: A Systematic Review.",
    revista: "International Journal of Sports Physiology and Performance, 17(6), 820–833.",
    doi: "10.1123/ijspp.2021-0435",
  },
  rosenblat2025: {
    citacao: "Rosenblat, M. A., Watt, J. A., Arnold, J. I. et al. (2025). Which Training Intensity Distribution Intervention will Produce the Greatest Improvements in Maximal Oxygen Uptake and Time-Trial Performance in Endurance Athletes? A Systematic Review and Network Meta-analysis of Individual Participant Data.",
    revista: "Sports Medicine, 55(3), 655–673.",
    doi: "10.1007/s40279-024-02149-3",
  },
  spencer2001: {
    citacao: "Spencer, M. R. & Gastin, P. B. (2001). Energy system contribution during 200- to 1500-m running in highly trained athletes.",
    revista: "Medicine & Science in Sports & Exercise, 33(1), 157–162.",
    doi: "10.1097/00005768-200101000-00024",
  },
  duffield2005: {
    citacao: "Duffield, R., Dawson, B. & Goodman, C. (2005). Energy system contribution to 1500- and 3000-metre track running.",
    revista: "Journal of Sports Sciences, 23(10), 993–1002.",
    doi: "10.1080/02640410400021963",
  },
  rapoport2010: {
    citacao: "Rapoport, B. I. (2010). Metabolic Factors Limiting Performance in Marathon Runners.",
    revista: "PLoS Computational Biology, 6(10), e1000960.",
    doi: "10.1371/journal.pcbi.1000960",
  },
  jones2021: {
    citacao: "Jones, A. M., Kirby, B. S., Clark, I. E. et al. (2021). Physiological demands of running at 2-hour marathon race pace.",
    revista: "Journal of Applied Physiology, 130(2), 369–379.",
    doi: "10.1152/japplphysiol.00647.2020",
  },
  vernillo2017: {
    citacao: "Vernillo, G., Giandolini, M., Edwards, W. B. et al. (2017). Biomechanics and Physiology of Uphill and Downhill Running.",
    revista: "Sports Medicine, 47(4), 615–629.",
    doi: "10.1007/s40279-016-0605-y",
  },
  minetti2002: {
    citacao: "Minetti, A. E., Moia, C., Roi, G. S. et al. (2002). Energy cost of walking and running at extreme uphill and downhill slopes.",
    revista: "Journal of Applied Physiology, 93(3), 1039–1046.",
    doi: "10.1152/japplphysiol.01177.2001",
  },
  giovanelli2016: {
    citacao: "Giovanelli, N., Ortiz, A. L. R., Henninger, K. & Kram, R. (2016). Energetics of vertical kilometer foot races; is steeper cheaper?",
    revista: "Journal of Applied Physiology, 120(3), 370–375.",
    doi: "10.1152/japplphysiol.00546.2015",
  },
  ehrstrom2018: {
    citacao: "Ehrström, S., Tartaruga, M. P., Easthope, C. S. et al. (2018). Short Trail Running Race: Beyond the Classic Model for Endurance Running Performance.",
    revista: "Medicine & Science in Sports & Exercise, 50(3), 580–588.",
    doi: "10.1249/mss.0000000000001467",
  },
  coates2021: {
    citacao: "Coates, A. M., Berard, J. A., King, T. J. & Burr, J. F. (2021). Physiological Determinants of Ultramarathon Trail-Running Performance.",
    revista: "International Journal of Sports Physiology and Performance, 16(10), 1454–1461.",
    doi: "10.1123/ijspp.2020-0766",
  },
  hoffman2011: {
    citacao: "Hoffman, M. D. & Fogard, K. (2011). Factors Related to Successful Completion of a 161-km Ultramarathon.",
    revista: "International Journal of Sports Physiology and Performance, 6(1), 25–37.",
    doi: "10.1123/ijspp.6.1.25",
  },
  tiller2019: {
    citacao: "Tiller, N. B., Roberts, J. D., Beasley, L. et al. (2019). International Society of Sports Nutrition Position Stand: nutritional considerations for single-stage ultra-marathon training and racing.",
    revista: "Journal of the International Society of Sports Nutrition, 16(1), 50.",
    doi: "10.1186/s12970-019-0312-9",
  },
  heiderscheit2011: {
    citacao: "Heiderscheit, B. C., Chumanov, E. S., Michalski, M. P. et al. (2011). Effects of Step Rate Manipulation on Joint Mechanics during Running.",
    revista: "Medicine & Science in Sports & Exercise, 43(2), 296–302.",
    doi: "10.1249/mss.0b013e3181ebedf4",
  },
  doyle2022: {
    citacao: "Doyle, E., Doyle, T. L. A., Bonacci, J. & Fuller, J. T. (2022). The Effectiveness of Gait Retraining on Running Kinematics, Kinetics, Performance, Pain, and Injury in Distance Runners: A Systematic Review With Meta-analysis.",
    revista: "Journal of Orthopaedic & Sports Physical Therapy, 52(4), 192–206.",
    doi: "10.2519/jospt.2022.10585",
  },
  bacon2013: {
    citacao: "Bacon, A. P., Carter, R. E., Ogle, E. A. & Joyner, M. J. (2013). VO2max Trainability and High Intensity Interval Training in Humans: A Meta-Analysis.",
    revista: "PLoS ONE, 8(9), e73182.",
    doi: "10.1371/journal.pone.0073182",
  },
  helgerud2007: {
    citacao: "Helgerud, J., Høydal, K., Wang, E. et al. (2007). Aerobic High-Intensity Intervals Improve VO2max More Than Moderate Training.",
    revista: "Medicine & Science in Sports & Exercise, 39(4), 665–671.",
    doi: "10.1249/mss.0b013e3180304570",
  },
  burke2011: {
    citacao: "Burke, L. M., Hawley, J. A., Wong, S. H. S. & Jeukendrup, A. E. (2011). Carbohydrates for training and competition.",
    revista: "Journal of Sports Sciences, 29(sup1), S17–S27.",
    doi: "10.1080/02640414.2011.585473",
  },
  wang2023: {
    citacao: "Wang, Z., Wang, Y., Gao, W. & Zhong, Y. (2023). Effects of tapering on performance in endurance athletes: A systematic review and meta-analysis.",
    revista: "PLOS ONE, 18(5), e0282838.",
    doi: "10.1371/journal.pone.0282838",
  },
  bosquet2007: {
    citacao: "Bosquet, L., Montpetit, J., Arvisais, D. & Mujika, I. (2007). Effects of Tapering on Performance: A Meta-Analysis.",
    revista: "Medicine & Science in Sports & Exercise, 39(8), 1358–1365.",
    doi: "10.1249/mss.0b013e31806010e0",
  },
  blagrove2018: {
    citacao: "Blagrove, R. C., Howatson, G. & Hayes, P. R. (2018). Effects of Strength Training on the Physiological Determinants of Middle- and Long-Distance Running Performance: A Systematic Review.",
    revista: "Sports Medicine, 48(5), 1117–1149.",
    doi: "10.1007/s40279-017-0835-7",
  },
  llanos2024: {
    citacao: "Llanos-Lagos, C., Ramirez-Campillo, R., Moran, J. & Sáez de Villarreal, E. (2024). Effect of Strength Training Programs in Middle- and Long-Distance Runners’ Economy at Different Running Speeds: A Systematic Review with Meta-analysis.",
    revista: "Sports Medicine, 54(4), 895–932.",
    doi: "10.1007/s40279-023-01978-y",
  },
  doherty2020: {
    citacao: "Doherty, C., Keogh, A., Davenport, J. et al. (2020). An evaluation of the training determinants of marathon performance: A meta-analysis with meta-regression.",
    revista: "Journal of Science and Medicine in Sport, 23(2), 182–188.",
    doi: "10.1016/j.jsams.2019.09.013",
  },
  frandsen2025: {
    citacao: "Schuster Brandt Frandsen, J., Hulme, A., Parner, E. T. et al. (2025). How much running is too much? Identifying high-risk running sessions in a 5200-person cohort study.",
    revista: "British Journal of Sports Medicine, 59(17), 1203–1210.",
    doi: "10.1136/bjsports-2024-109380",
  },
  buist2008: {
    citacao: "Buist, I., Bredeweg, S. W., van Mechelen, W. et al. (2008). No Effect of a Graded Training Program on the Number of Running-Related Injuries in Novice Runners: A Randomized Controlled Trial.",
    revista: "The American Journal of Sports Medicine, 36(1), 33–39.",
    doi: "10.1177/0363546507307505",
  },
  smyth2018: {
    citacao: "Smyth, B. (2018). Fast starters and slow finishers: A large-scale data analysis of pacing at the beginning and end of the marathon for recreational runners.",
    revista: "Journal of Sports Analytics, 4(3), 229–242.",
    doi: "10.3233/jsa-170205",
  },
  bontemps2020: {
    citacao: "Bontemps, B., Vercruyssen, F., Gruet, M. & Louis, J. (2020). Downhill Running: What Are The Effects and How Can We Adapt? A Narrative Review.",
    revista: "Sports Medicine, 50(12), 2083–2110.",
    doi: "10.1007/s40279-020-01355-z",
  },
  viljoen2022: {
    citacao: "Viljoen, C., Janse van Rensburg, D. C., van Mechelen, W. et al. (2022). Trail running injury risk factors: a living systematic review.",
    revista: "British Journal of Sports Medicine, 56(10), 577–587.",
    doi: "10.1136/bjsports-2021-104858",
  },
  barnes2015: {
    citacao: "Barnes, K. R. & Kilding, A. E. (2015). Strategies to Improve Running Economy.",
    revista: "Sports Medicine, 45(1), 37–56.",
    doi: "10.1007/s40279-014-0246-y",
  },
  bergeron2015: {
    citacao: "Bergeron, M. F., Mountjoy, M., Armstrong, N. et al. (2015). International Olympic Committee consensus statement on youth athletic development.",
    revista: "British Journal of Sports Medicine, 49(13), 843–851.",
    doi: "10.1136/bjsports-2015-094962",
  },
  ford2011: {
    citacao: "Ford, P., De Ste Croix, M., Lloyd, R. et al. (2011). The Long-Term Athlete Development model: Physiological evidence and application.",
    revista: "Journal of Sports Sciences, 29(4), 389–402.",
    doi: "10.1080/02640414.2010.536849",
  },
  lloyd2014: {
    citacao: "Lloyd, R. S., Faigenbaum, A. D., Stone, M. H. et al. (2014). Position statement on youth resistance training: the 2014 International Consensus.",
    revista: "British Journal of Sports Medicine, 48(7), 498–505.",
    doi: "10.1136/bjsports-2013-092952",
  },
  jayanthi2013: {
    citacao: "Jayanthi, N., Pinkham, C., Dugas, L. et al. (2013). Sports Specialization in Young Athletes: Evidence-Based Recommendations.",
    revista: "Sports Health: A Multidisciplinary Approach, 5(3), 251–257.",
    doi: "10.1177/1941738112464626",
  },
  abbiss2008: {
    citacao: "Abbiss, C. R. & Laursen, P. B. (2008). Describing and Understanding Pacing Strategies during Athletic Competition.",
    revista: "Sports Medicine, 38(3), 239–252.",
    doi: "10.2165/00007256-200838030-00004",
  },
  tanaka2001: {
    citacao: "Tanaka, H., Monahan, K. D. & Seals, D. R. (2001). Age-predicted maximal heart rate revisited.",
    revista: "Journal of the American College of Cardiology, 37(1), 153–156.",
    doi: "10.1016/s0735-1097(00)01054-8",
  },
} satisfies Record<string, Estudo>

export type EstudoId = keyof typeof ESTUDOS
