import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Home, BookOpen, Target, CheckCircle2, XCircle, ChevronRight, ChevronLeft,
  Play, Pause, RotateCcw, SkipForward, SkipBack, Gauge, Award, Download,
  Moon, Sun, Clock, BarChart3, FileText, Sparkles, Lock, Unlock, Code2,
  PenLine, Trophy, Flame, GraduationCap, Calculator, TrendingUp, AlertTriangle,
  Lightbulb, ListChecks, Save, ChevronDown, Folder, FileCode, Zap, Menu, X,
  Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Undo2, Redo2
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, BarChart, Bar
} from "recharts";

/* ============================================================================
   TP4 — OPTIMISATION NUMÉRIQUE : NEWTON, ROSENBROCK, BFGS & DFP
   Plateforme pédagogique interactive — VS Code Dark+ Edition
   + Système de navigation moderne (Sidebar, ExerciseNavigator, QuestionNavigator)
   ============================================================================ */


const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap');

  :root {
    --vsc-bg:        #1E1E1E;
    --vsc-sidebar:   #252526;
    --vsc-header:    #2D2D30;
    --vsc-text:      #D4D4D4;
    --vsc-text2:     #9CDCFE;
    --vsc-blue:      #007ACC;
    --vsc-teal:      #4EC9B0;
    --vsc-orange:    #CE9178;
    --vsc-red:       #F44747;
    --vsc-border:    #3C3C3C;
    --vsc-green:     #6A9955;
    --vsc-yellow:    #DCDCAA;
    --vsc-purple:    #C586C0;
    --vsc-selection: #264F78;
    --vsc-scrollbar: #424242;
  }

  *, *::before, *::after { box-sizing: border-box; }

  body {
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    background: var(--vsc-bg);
    color: var(--vsc-text);
    margin: 0;
  }

  @keyframes fadein   { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
  @keyframes slidedown{ from { opacity:0; transform:translateY(-10px) scaleY(0.96); } to { opacity:1; transform:none; } }
  @keyframes slideup  { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
  @keyframes pulseglow{ 0%,100%{ box-shadow:0 0 0 0 rgba(0,122,204,0.4); } 50%{ box-shadow:0 0 0 6px rgba(0,122,204,0); } }

  ::-webkit-scrollbar { width:8px; height:8px; }
  ::-webkit-scrollbar-track { background:var(--vsc-bg); }
  ::-webkit-scrollbar-thumb { background:var(--vsc-scrollbar); border-radius:4px; }
  ::-webkit-scrollbar-thumb:hover { background:#555; }

  ::selection { background:var(--vsc-selection); color:#fff; }
  input[type=range] { accent-color: var(--vsc-blue); }

  .vsc-editor {
    font-family: 'JetBrains Mono','Fira Code','Cascadia Code',Consolas,monospace !important;
    font-size: 15px !important;
    line-height: 1.65 !important;
    letter-spacing: 0.25px;
  }
  .vsc-editor:focus { outline: none; box-shadow: inset 0 0 0 1px var(--vsc-blue); }

  .katex { color: var(--vsc-text) !important; }

  @media print {
    .no-print { display:none !important; }
    body { background:#fff; color:#000; }
    .report-rich-text h1, .report-rich-text h2, .report-rich-text h3 { color: #1e293b !important; }
    .report-rich-text blockquote { border-left: 3px solid #007ACC; padding-left: 1em; color: #475569; background: #f1f5f9; }
    .report-rich-text ul { list-style: disc; padding-left: 1.5em; }
    .report-rich-text ol { list-style: decimal; padding-left: 1.5em; }
    .report-rich-text b, .report-rich-text strong { font-weight: 700; }
    .report-rich-text i, .report-rich-text em { font-style: italic; }
    .report-rich-text u { text-decoration: underline; }
    .report-rich-text s { text-decoration: line-through; }
  }
`;

/* ---------------------------------------------------------------------------
   KATEX SUPPORT
   --------------------------------------------------------------------------- */

function useKaTeX() {
  const [ready, setReady] = useState(typeof window !== "undefined" && !!window.katex);
  useEffect(() => {
    if (window.katex) { setReady(true); return; }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js";
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);
  return ready;
}

function Latex({ children, block = false }) {
  const ready = useKaTeX();
  const ref = useRef(null);
  useEffect(() => {
    if (!ready || !ref.current || !window.katex) return;
    try {
      window.katex.render(String(children), ref.current, {
        displayMode: block, throwOnError: false, errorColor: "#F44747",
      });
    } catch (_) {}
  }, [children, block, ready]);
  if (!ready) return <span style={{ fontFamily: "JetBrains Mono,monospace", fontSize: "0.9em", opacity: 0.7 }}>{children}</span>;
  return <span ref={ref} />;
}

function MathText({ children }) {
  if (typeof children !== "string") return <>{children}</>;
  const parts = children.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("$$") && p.endsWith("$$")) return <Latex key={i} block>{p.slice(2, -2)}</Latex>;
        if (p.startsWith("$") && p.endsWith("$"))   return <Latex key={i}>{p.slice(1, -1)}</Latex>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/* ---------------------------------------------------------------------------
   1. NUMERICAL TOOLS
   --------------------------------------------------------------------------- */

const EPS = 1e-5;
function gradFD(f, x, y) {
  return [(f(x+EPS,y)-f(x-EPS,y))/(2*EPS), (f(x,y+EPS)-f(x,y-EPS))/(2*EPS)];
}
function hessFD(f, x, y) {
  const h=1e-4;
  const fxx=(f(x+h,y)-2*f(x,y)+f(x-h,y))/(h*h);
  const fyy=(f(x,y+h)-2*f(x,y)+f(x,y-h))/(h*h);
  const fxy=(f(x+h,y+h)-f(x+h,y-h)-f(x-h,y+h)+f(x-h,y-h))/(4*h*h);
  return [[fxx,fxy],[fxy,fyy]];
}
function inv2x2(H) {
  const [[a,b],[c,d]]=H, det=a*d-b*c;
  if(Math.abs(det)<1e-12) return null;
  return [[d/det,-b/det],[-c/det,a/det]];
}
function matVec(M,v){ return [M[0][0]*v[0]+M[0][1]*v[1],M[1][0]*v[0]+M[1][1]*v[1]]; }
function norm(v){ return Math.sqrt(v[0]*v[0]+v[1]*v[1]); }
function sub(a,b){ return [a[0]-b[0],a[1]-b[1]]; }
function add(a,b){ return [a[0]+b[0],a[1]+b[1]]; }
function scale(v,s){ return [v[0]*s,v[1]*s]; }
function outer(a,b){ return [[a[0]*b[0],a[0]*b[1]],[a[1]*b[0],a[1]*b[1]]]; }
function matAdd(A,B){ return [[A[0][0]+B[0][0],A[0][1]+B[0][1]],[A[1][0]+B[1][0],A[1][1]+B[1][1]]]; }
function matSub(A,B){ return [[A[0][0]-B[0][0],A[0][1]-B[0][1]],[A[1][0]-B[1][0],A[1][1]-B[1][1]]]; }
function matScale(A,s){ return [[A[0][0]*s,A[0][1]*s],[A[1][0]*s,A[1][1]*s]]; }
function dot(a,b){ return a[0]*b[0]+a[1]*b[1]; }
function matMul(A,B){ return [[A[0][0]*B[0][0]+A[0][1]*B[1][0],A[0][0]*B[0][1]+A[0][1]*B[1][1]],[A[1][0]*B[0][0]+A[1][1]*B[1][0],A[1][0]*B[0][1]+A[1][1]*B[1][1]]]; }

function backtrack(f,x,dir,grad0,alpha0=1){
  let alpha=alpha0; const fx=f(x[0],x[1]), slope=dot(grad0,dir); let iter=0;
  while(iter<40){ const xn=add(x,scale(dir,alpha)); if(f(xn[0],xn[1])<=fx+1e-4*alpha*slope||alpha<1e-8) break; alpha*=0.5; iter++; }
  return alpha;
}

function runNewton(f,x0,{tol=1e-6,maxIter=30,useLineSearch=true}={}){
  const steps=[]; let x=[...x0];
  for(let k=0;k<=maxIter;k++){
    const g=gradFD(f,x[0],x[1]), gn=norm(g);
    steps.push({iter:k,x:[...x],fx:f(x[0],x[1]),gradNorm:gn});
    if(gn<tol) break;
    const H=hessFD(f,x[0],x[1]), Hinv=inv2x2(H);
    if(!Hinv) break;
    let dir=scale(matVec(Hinv,g),-1);
    const alpha=useLineSearch?backtrack(f,x,dir,g):1;
    x=add(x,scale(dir,alpha));
    if(k===maxIter) steps.push({iter:k+1,x:[...x],fx:f(x[0],x[1]),gradNorm:norm(gradFD(f,x[0],x[1]))});
  }
  return steps;
}

function runQuasiNewton(f,x0,method="BFGS",{tol=1e-6,maxIter=60}={}){
  const steps=[]; let x=[...x0], Binv=[[1,0],[0,1]], g=gradFD(f,x[0],x[1]);
  steps.push({iter:0,x:[...x],fx:f(x[0],x[1]),gradNorm:norm(g)});
  for(let k=0;k<maxIter;k++){
    if(norm(g)<tol) break;
    const dir=scale(matVec(Binv,g),-1), alpha=backtrack(f,x,dir,g,1);
    const xNew=add(x,scale(dir,alpha)), gNew=gradFD(f,xNew[0],xNew[1]);
    const s=sub(xNew,x), y=sub(gNew,g), sy=dot(s,y);
    if(Math.abs(sy)>1e-10){
      if(method==="BFGS"){
        const I=[[1,0],[0,1]], rho=1/sy;
        const t1=matSub(I,matScale(outer(s,y),rho)), t2=matSub(I,matScale(outer(y,s),rho));
        Binv=matAdd(matMul(matMul(t1,Binv),t2),matScale(outer(s,s),rho));
      } else {
        const Bs=matVec(Binv,y), denom=dot(y,Bs);
        Binv=matAdd(Binv,matAdd(matScale(outer(s,s),1/sy),denom?matScale(outer(Bs,Bs),-1/denom):[[0,0],[0,0]]));
      }
    }
    x=xNew; g=gNew;
    steps.push({iter:k+1,x:[...x],fx:f(x[0],x[1]),gradNorm:norm(g)});
  }
  return steps;
}

/* ---------------------------------------------------------------------------
   2. EXERCISES
   --------------------------------------------------------------------------- */

const EXERCISES = [
  {
    id:"ex5", num:5,
    title:"Fonction quadratique & méthode de Newton",
    short:"Newton — convergence en 1 itération",
    f:(x,y)=>x*x+x*y+y*y-6*x-9*y,
    fStr:"f(x,y) = x² + xy + y² − 6x − 9y",
    fLatex:"f(x,y) = x^2 + xy + y^2 - 6x - 9y",
    domain:{xmin:-2,xmax:6,ymin:-2,ymax:10},
    x0:[0,0], critical:[1,4], color:"#6366f1",
    course:{
      title:"Gradient, Hessienne et méthode de Newton",
      points:[
        "Le gradient $\\nabla f(x,y) = (\\partial f/\\partial x,\\, \\partial f/\\partial y)$ pointe dans la direction de plus forte croissance de $f$. Un point critique vérifie $\\nabla f = (0,0)$.",
        "La Hessienne $H(x,y)$ regroupe les dérivées secondes. Si $H$ est définie positive (valeurs propres $> 0$), le point critique est un minimum local.",
        "La méthode de Newton met à jour le point courant par $x_{k+1} = x_k - H(x_k)^{-1}\\nabla f(x_k)$. Pour une fonction quadratique, elle converge en une seule itération !",
        "Piège : oublier de vérifier que $H$ est inversible avant de calculer $H^{-1}$, ou confondre 'point critique' et 'minimum' sans vérifier le signe de la Hessienne.",
      ],
      pitfalls:[
        "Confondre $\\nabla f = 0$ (point critique) avec minimum global sans test de la Hessienne.",
        "Erreur de signe lors de la résolution du système $2 \\times 2$ issu de $\\nabla f = 0$.",
        "Oublier le critère d'arrêt $\\|\\nabla f\\| < \\varepsilon$ et boucler indéfiniment.",
      ],
    },
    algoSteps:[
      "Trouver $x^*$ tel que $\\nabla f(x^*) = 0$ et $H(x^*) \\succ 0$ (minimum local).",
      "Approximer $f$ localement par son développement de Taylor à l'ordre 2.",
      "Entrées : point initial $x_0$, tolérance $\\varepsilon$, $N_{max}$ itérations.",
      "Sortie : point approché $x^*$ et valeur $f(x^*)$.",
    ],
    pseudocode:`Algorithme Newton(f, x0, eps, Nmax)
  x ← x0
  pour k = 0 à Nmax faire
      g ← ∇f(x)
      si ‖g‖ < eps alors retourner x
      H ← Hessienne(f, x)
      d ← −H⁻¹ · g
      x ← x + d
  fin pour
  retourner x`,
  },
  {
    id:"ex6", num:6,
    title:"Fonction de Rosenbrock & vitesse de convergence",
    short:"Newton sur une vallée non-quadratique",
    f:(x,y)=>100*(y-x*x)*(y-x*x)+(1-x)*(1-x),
    fStr:"f(x,y) = 100(y − x²)² + (1 − x)²",
    fLatex:"f(x,y) = 100(y - x^2)^2 + (1 - x)^2",
    domain:{xmin:-2.2,xmax:2.2,ymin:-1.5,ymax:3.5},
    x0:[-1,-2], critical:[1,1], color:"#f59e0b",
    course:{
      title:"Convergence quadratique & fonctions mal conditionnées",
      points:[
        "La fonction de Rosenbrock est le « banc d'essai » classique : son minimum global $(1,1)$ se trouve au fond d'une vallée étroite et courbée.",
        "Loin du minimum, la Hessienne est très mal conditionnée : Newton peut faire de grands pas erratiques sans recherche linéaire.",
        "Près du minimum, Newton retrouve la convergence quadratique : $\\|x_{k+1} - x^*\\| \\leq C\\cdot\\|x_k - x^*\\|^2$.",
        "Tracer $\\log(\\|x_k - x^*\\|)$ en fonction de $k$ : une pente qui double confirme la convergence quadratique.",
        "Bonne pratique : coupler Newton à une recherche linéaire (règle d'Armijo) loin de la solution.",
      ],
      pitfalls:[
        "Lancer Newton « pur » (sans recherche linéaire) loin du minimum : risque de divergence.",
        "Confondre convergence quadratique et convergence rapide : vérifier le rapport $\\|e_{k+1}\\|/\\|e_k\\|^2$.",
        "Oublier que la Hessienne change à chaque itération : il faut la recalculer.",
      ],
    },
    algoSteps:[
      "Minimiser une fonction non quadratique fortement courbée.",
      "Newton classique, mais le comportement loin du minimum nécessite vigilance.",
      "Entrées : $x_0 = (-1,-2)$, tolérance $\\varepsilon$, $N_{max}$ itérations.",
      "Sortie : suite $(x_k)$, normes $\\|x_k - x^*\\|$, taux de convergence.",
    ],
    pseudocode:`Algorithme Newton-Rosenbrock(f, x0, eps, Nmax)
  x ← x0
  pour k = 0 à Nmax faire
      g ← ∇f(x) ;  H ← Hessienne(f, x)
      si ‖g‖ < eps alors retourner x
      d ← −H⁻¹ · g
      α ← recherche_linéaire(f, x, d)   # règle d'Armijo
      x ← x + α·d
      enregistrer ‖x − x*‖
  fin pour`,
  },
  {
    id:"ex7", num:7,
    title:"f(x,y) = eˣ⁺ʸ + (x−y)² : Newton, BFGS, DFP",
    short:"Quand le minimum n'est pas atteint",
    f:(x,y)=>Math.exp(x+y)+(x-y)*(x-y),
    fStr:"f(x,y) = e^(x+y) + (x − y)²",
    fLatex:"f(x,y) = e^{x+y} + (x - y)^2",
    domain:{xmin:-3,xmax:1.5,ymin:-3,ymax:1.5},
    x0:[0.5,-0.5], critical:null, color:"#ef4444",
    course:{
      title:"BFGS, DFP, et existence du minimum",
      points:[
        "BFGS et DFP construisent itérativement une approximation de $H^{-1}$ à partir des seules valeurs du gradient, sans jamais calculer la Hessienne exacte.",
        "Posons $u = x+y$, $v = x-y$. On a $f = e^u + v^2$. Comme $\\partial f/\\partial u = e^u > 0$, $f$ est croissante en $u$ : $\\nabla f = (0,0)$ n'a AUCUNE solution réelle.",
        "Conséquence majeure : $f$ n'a pas de minimum atteint. Sa borne inférieure est 0 quand $u \\to -\\infty$ et $v \\to 0$, mais c'est un infimum, pas un minimum.",
        "Newton, BFGS et DFP ne convergent pas vers un point critique : les itérés s'éloignent vers $x+y \\to -\\infty$ tout en gardant $x-y \\approx 0$.",
        "Ces algorithmes supposent l'existence d'un minimum — il faut toujours le vérifier avant de lancer !",
      ],
      pitfalls:[
        "Lancer un solveur sans vérifier l'existence d'un minimum : les nombres semblent converger… vers rien.",
        "Confondre BFGS et DFP : formules de mise à jour différentes, BFGS généralement plus robuste.",
        "Interpréter un $\\|\\nabla f\\|$ qui décroît lentement comme une convergence.",
      ],
    },
    algoSteps:[
      "Comparer Newton, BFGS et DFP sur une fonction sans point critique réel.",
      "$B_{k+1}^{-1}$ est mis à jour depuis $s_k = x_{k+1}-x_k$ et $y_k = \\nabla f(x_{k+1})-\\nabla f(x_k)$.",
      "Entrées : $x_0 = (0.5,\\, -0.5)$, tolérance $\\varepsilon$, $N_{max}$ itérations.",
      "Sortie : trajectoires comparées et constat de non-convergence.",
    ],
    pseudocode:`Algorithme QuasiNewton(f, x0, methode, eps, Nmax)
  x ← x0 ; Binv ← I   # approximation initiale de H⁻¹
  g ← ∇f(x)
  pour k = 0 à Nmax faire
      si ‖g‖ < eps alors retourner x
      d ← −Binv · g
      α ← recherche_linéaire(f, x, d)
      x_nouv ← x + α·d ; g_nouv ← ∇f(x_nouv)
      s ← x_nouv − x ; y ← g_nouv − g
      Binv ← MiseÀJour(methode, Binv, s, y)
      x ← x_nouv ; g ← g_nouv
  fin pour`,
  },
];

/* ---------------------------------------------------------------------------
   3. QUIZZES (unchanged)
   --------------------------------------------------------------------------- */

const QUIZZES = {
  ex5:[
    { type:"qcm", q:"Quelle est la Hessienne de f(x,y) = x² + xy + y² − 6x − 9y ?", options:["[[2,1],[1,2]]","[[1,1],[1,1]]","[[2,0],[0,2]]","[[−2,1],[1,−2]]"], correct:0, explain:"∂²f/∂x² = 2, ∂²f/∂y² = 2, ∂²f/∂x∂y = 1, donc H = [[2,1],[1,2]], constante car f est quadratique." },
    { type:"vf", q:"La méthode de Newton converge en une seule itération pour cette fonction, quel que soit le point de départ.", correct:true, explain:"Vrai : f étant quadratique, son développement de Taylor à l'ordre 2 est exact, donc Newton trouve le minimum exact en une itération." },
    { type:"qcm", q:"Quel est le point critique de f ?", options:["(1,4)","(4,1)","(3,3)","(0,0)"], correct:0, explain:"En résolvant 2x+y=6 et x+2y=9, on obtient x=1, y=4." },
    { type:"vf", q:"Une Hessienne définie positive en un point critique garantit qu'il s'agit d'un minimum local.", correct:true, explain:"Vrai : c'est le critère du second ordre classique en optimisation sans contrainte." },
  ],
  ex6:[
    { type:"qcm", q:"Pourquoi la fonction de Rosenbrock est-elle un test classique en optimisation ?", options:["Son minimum est au fond d'une vallée étroite et courbée, difficile à suivre","Elle n'a pas de minimum","Elle est linéaire","Elle n'a pas de gradient"], correct:0, explain:"La vallée en forme de banane rend la descente lente pour les méthodes de premier ordre." },
    { type:"vf", q:"x* = (1,1) est le minimum global de la fonction de Rosenbrock, avec f(x*) = 0.", correct:true, explain:"Vrai : les deux termes (y−x²)² et (1−x)² sont nuls exactement en (1,1)." },
    { type:"qcm", q:"Près du minimum, si H(x*) est définie positive, quel est le taux de convergence théorique de Newton ?", options:["Quadratique","Linéaire","Sous-linéaire","Il n'y a pas de convergence"], correct:0, explain:"C'est la propriété phare de la méthode de Newton : convergence locale quadratique." },
    { type:"vf", q:"Newton, utilisé sans recherche linéaire, peut diverger lorsqu'on démarre loin du minimum sur une fonction mal conditionnée.", correct:true, explain:"Vrai : sans contrôle du pas, la direction de Newton peut surcorriger dans une vallée très courbée." },
  ],
  ex7:[
    { type:"qcm", q:"Le système ∇f(x,y) = (0,0) pour f = e^(x+y) + (x−y)² admet :", options:["Aucune solution réelle","Une unique solution","Une infinité de solutions","Exactement deux solutions"], correct:0, explain:"En sommant les deux équations du gradient, on obtient 2e^(x+y) = 0, impossible." },
    { type:"vf", q:"f atteint un minimum global en un point (x,y) du plan.", correct:false, explain:"Faux : l'infimum de f est 0 (à la limite quand x+y → −∞ et x=y), mais ce 0 n'est jamais atteint." },
    { type:"qcm", q:"BFGS et DFP construisent itérativement une approximation de :", options:["L'inverse de la matrice Hessienne","Le gradient exact","La fonction f elle-même","Les valeurs propres de f"], correct:0, explain:"Les méthodes de quasi-Newton approximent l'inverse de la Hessienne à partir des variations du gradient." },
    { type:"qcm", q:"Que va-t-il se passer si on lance Newton, BFGS et DFP sur cette fonction ?", options:["Les itérés s'éloignent indéfiniment (x+y → −∞) sans converger vers un point critique","Les trois méthodes convergent exactement vers le même point en 2 itérations","Seul Newton converge, pas BFGS ni DFP","Toutes les méthodes échouent immédiatement avec une erreur numérique"], correct:0, explain:"Comme aucun point critique n'existe, les algorithmes suivent la pente décroissante indéfiniment." },
  ],
};

/* ---------------------------------------------------------------------------
   4. PERSISTANCE
   --------------------------------------------------------------------------- */

const STORAGE_KEY = "tp4_optim_state_v1";
function loadState() { try { const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); } catch(_){} return null; }
function saveState(s) { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(s)); } catch(_){} }

/* ---------------------------------------------------------------------------
   5. CONTOUR PLOT
   --------------------------------------------------------------------------- */

function ContourPlot({ exo, trajectories, activeStepIndex }) {
  const {f,domain}=exo, W=560,H=420,PAD=40;
  const grid=useMemo(()=>{
    const N=60; let minV=Infinity,maxV=-Infinity; const raw=[];
    for(let i=0;i<N;i++){
      const row=[], x=domain.xmin+(i/(N-1))*(domain.xmax-domain.xmin);
      for(let j=0;j<N;j++){
        const y=domain.ymin+(j/(N-1))*(domain.ymax-domain.ymin);
        let v=f(x,y); if(!isFinite(v)) v=1e6;
        v=Math.log(1+Math.abs(v))*Math.sign(v||1);
        row.push(v); if(v<minV) minV=v; if(v>maxV) maxV=v;
      }
      raw.push(row);
    }
    return{raw,N,minV,maxV};
  },[f,domain]);

  const toPx=(x,y)=>[PAD+((x-domain.xmin)/(domain.xmax-domain.xmin))*(W-2*PAD), H-PAD-((y-domain.ymin)/(domain.ymax-domain.ymin))*(H-2*PAD)];

  const colorFor=(v)=>{
    const t=(v-grid.minV)/(grid.maxV-grid.minV||1);
    const stops=[[30,41,99],[37,99,235],[34,197,94],[250,204,21],[239,68,68]];
    const idx=Math.min(stops.length-2,Math.floor(t*(stops.length-1)));
    const lt=t*(stops.length-1)-idx, c0=stops[idx],c1=stops[idx+1];
    return `rgb(${Math.round(c0[0]+(c1[0]-c0[0])*lt)},${Math.round(c0[1]+(c1[1]-c0[1])*lt)},${Math.round(c0[2]+(c1[2]-c0[2])*lt)})`;
  };

  const cw=(W-2*PAD)/grid.N, ch=(H-2*PAD)/grid.N;
  const palette=["#6366f1","#f59e0b","#ec4899"];

  return (
    <div style={{borderRadius:10,border:"1px solid var(--vsc-border)",background:"#0d1117",padding:12,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"}}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{borderRadius:6,overflow:"hidden",display:"block"}}>
        <rect x={0} y={0} width={W} height={H} fill="#0d1117"/>
        {grid.raw.map((row,i)=>row.map((v,j)=>{
          const x=domain.xmin+(i/(grid.N-1))*(domain.xmax-domain.xmin);
          const y=domain.ymin+(j/(grid.N-1))*(domain.ymax-domain.ymin);
          const [px,py]=toPx(x,y);
          return <rect key={`${i}-${j}`} x={px-cw/2} y={py-ch/2} width={cw+0.5} height={ch+0.5} fill={colorFor(v)} opacity={0.85}/>;
        }))}
        <line x1={PAD} y1={H-PAD} x2={W-PAD} y2={H-PAD} stroke="#475569" strokeWidth={1}/>
        <line x1={PAD} y1={PAD} x2={PAD} y2={H-PAD} stroke="#475569" strokeWidth={1}/>
        {exo.critical&&(()=>{const[px,py]=toPx(exo.critical[0],exo.critical[1]);return(<g><circle cx={px} cy={py} r={9} fill="none" stroke="#fff" strokeWidth={2} opacity={0.6}/><circle cx={px} cy={py} r={4} fill="#fff" opacity={0.9}/></g>);})()}
        {trajectories.map((traj,ti)=>{
          const limit=activeStepIndex==null?traj.steps.length:Math.min(activeStepIndex+1,traj.steps.length);
          const pts=traj.steps.slice(0,limit).map(s=>toPx(s.x[0],s.x[1]));
          const pathD=pts.map((p,idx)=>(idx===0?`M${p[0]},${p[1]}`:`L${p[0]},${p[1]}`)).join(" ");
          return(<g key={ti}><path d={pathD} fill="none" stroke={palette[ti%palette.length]} strokeWidth={2.5} opacity={0.95} strokeLinejoin="round"/>{pts.map((p,idx)=>(<circle key={idx} cx={p[0]} cy={p[1]} r={idx===pts.length-1?5:2.5} fill={palette[ti%palette.length]} stroke="#fff" strokeWidth={idx===pts.length-1?1.5:0}/>))}</g>);
        })}
      </svg>
      <div style={{display:"flex",gap:14,marginTop:10,flexWrap:"wrap"}}>
        {trajectories.map((t,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"var(--vsc-text)",fontFamily:"JetBrains Mono,monospace"}}><span style={{width:10,height:10,borderRadius:"50%",background:palette[i%palette.length],display:"inline-block"}}/>{t.label}</div>))}
        {exo.critical&&(<div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"var(--vsc-text)"}}><span style={{width:10,height:10,borderRadius:"50%",border:"2px solid #fff",background:"transparent",display:"inline-block"}}/>Point critique</div>)}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   6. ALGO PLAYER
   --------------------------------------------------------------------------- */

function AlgoPlayer({steps,index,setIndex,playing,setPlaying,speed,setSpeed}){
  useEffect(()=>{
    if(!playing) return;
    if(index>=steps.length-1){setPlaying(false);return;}
    const t=setTimeout(()=>setIndex(i=>Math.min(i+1,steps.length-1)),900/speed);
    return()=>clearTimeout(t);
  },[playing,index,speed,steps.length,setIndex,setPlaying]);

  const cur=steps[Math.min(index,steps.length-1)];
  const btn={padding:"7px",borderRadius:6,border:"1px solid var(--vsc-border)",background:"var(--vsc-header)",color:"var(--vsc-text)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s"};

  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
        <button onClick={()=>{setIndex(0);setPlaying(false);}} style={btn} title="Revenir au début"><RotateCcw size={14}/></button>
        <button onClick={()=>setIndex(i=>Math.max(0,i-1))} style={btn} title="Étape précédente"><SkipBack size={14}/></button>
        <button onClick={()=>setPlaying(p=>!p)} title="Lecture / Pause"
          style={{...btn,background:"var(--vsc-blue)",borderColor:"var(--vsc-blue)",color:"#fff",padding:"8px 14px",animation:playing?"pulseglow 2s infinite":"none"}}>
          {playing?<Pause size={14}/>:<Play size={14}/>}
        </button>
        <button onClick={()=>setIndex(i=>Math.min(steps.length-1,i+1))} style={btn} title="Étape suivante"><SkipForward size={14}/></button>
        <div style={{display:"flex",alignItems:"center",gap:4,marginLeft:4}}>
          <Gauge size={12} style={{color:"var(--vsc-text2)"}}/>
          {[0.5,1,2,4].map(s=>(
            <button key={s} onClick={()=>setSpeed(s)} style={{padding:"4px 8px",borderRadius:4,border:"1px solid var(--vsc-border)",fontSize:12,background:speed===s?"var(--vsc-blue)":"var(--vsc-header)",color:speed===s?"#fff":"var(--vsc-text)",cursor:"pointer",fontFamily:"JetBrains Mono,monospace",transition:"all 0.15s"}}>{s}x</button>
          ))}
        </div>
        <span style={{fontFamily:"JetBrains Mono,monospace",fontSize:12,color:"var(--vsc-green)",marginLeft:"auto"}}>étape {index+1}/{steps.length}</span>
      </div>
      <input type="range" min={0} max={steps.length-1} value={index} onChange={e=>{setIndex(Number(e.target.value));setPlaying(false);}} style={{width:"100%",accentColor:"var(--vsc-blue)"}}/>
      {cur&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
          {[{label:"x, y",val:`(${cur.x[0].toFixed(4)}, ${cur.x[1].toFixed(4)})`},{label:"f(x,y)",val:cur.fx.toExponential(3)},{label:"‖∇f‖",val:cur.gradNorm.toExponential(3)}].map(({label,val})=>(
            <div key={label} style={{background:"var(--vsc-bg)",border:"1px solid var(--vsc-border)",borderRadius:6,padding:"8px 10px",textAlign:"center"}}>
              <div style={{fontSize:10,textTransform:"uppercase",color:"var(--vsc-text2)",letterSpacing:"0.06em",marginBottom:4,fontFamily:"JetBrains Mono,monospace"}}>{label}</div>
              <div style={{fontFamily:"JetBrains Mono,monospace",fontSize:13,color:"var(--vsc-yellow)"}}>{val}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   7. ANSWER ZONE (VS Code style editor)
   --------------------------------------------------------------------------- */

/* ---------------------------------------------------------------------------
   PYTHON SYNTAX HIGHLIGHTER — tokenizer single-pass
   --------------------------------------------------------------------------- */
const PY_KEYWORDS = new Set([
  "False","None","True","and","as","assert","async","await","break","class",
  "continue","def","del","elif","else","except","finally","for","from",
  "global","if","import","in","is","lambda","nonlocal","not","or","pass",
  "raise","return","try","while","with","yield",
]);
const PY_BUILTINS = new Set([
  "abs","all","any","bin","bool","callable","chr","dict","dir","divmod",
  "enumerate","eval","exec","filter","float","format","frozenset","getattr",
  "globals","hasattr","hash","help","hex","id","input","int","isinstance",
  "issubclass","iter","len","list","locals","map","max","min","next","object",
  "oct","open","ord","pow","print","property","range","repr","reversed",
  "round","set","setattr","slice","sorted","staticmethod","str","sum","super",
  "tuple","type","vars","zip","__name__","__init__","__main__",
  "numpy","np","scipy","plt","matplotlib","sympy","math","os","sys","re",
]);

function tokenizePython(code) {
  const tokens = [];
  let i = 0, n = code.length;
  while (i < n) {
    // newline
    if (code[i] === "\n") { tokens.push({ type: "nl", v: "\n" }); i++; continue; }
    // comment
    if (code[i] === "#") {
      let j = i; while (j < n && code[j] !== "\n") j++;
      tokens.push({ type: "comment", v: code.slice(i, j) }); i = j; continue;
    }
    // triple-quoted string
    if ((code[i] === '"' || code[i] === "'") && code.slice(i, i+3) === code[i].repeat(3)) {
      const q = code[i].repeat(3); let j = i + 3;
      while (j < n && code.slice(j, j+3) !== q) j++;
      j += 3;
      tokens.push({ type: "string", v: code.slice(i, j) }); i = j; continue;
    }
    // single-quoted string
    if (code[i] === '"' || code[i] === "'") {
      const q = code[i]; let j = i + 1;
      while (j < n && code[j] !== q && code[j] !== "\n") {
        if (code[j] === "\\") j++;
        j++;
      }
      j++;
      tokens.push({ type: "string", v: code.slice(i, j) }); i = j; continue;
    }
    // number
    if (/[0-9]/.test(code[i]) || (code[i] === "." && /[0-9]/.test(code[i+1]||""))) {
      let j = i;
      while (j < n && /[0-9a-fA-FxXoObBjJ._]/.test(code[j])) j++;
      tokens.push({ type: "number", v: code.slice(i, j) }); i = j; continue;
    }
    // identifier / keyword / builtin / class / decorator
    if (/[a-zA-Z_]/.test(code[i])) {
      let j = i; while (j < n && /\w/.test(code[j])) j++;
      const word = code.slice(i, j);
      // check what follows for function/class detection
      let k = j; while (k < n && (code[k] === " " || code[k] === "\t")) k++;
      let type = "ident";
      if (PY_KEYWORDS.has(word)) {
        type = word === "class" ? "kw_class" : "keyword";
      } else if (PY_BUILTINS.has(word)) {
        type = "builtin";
      } else if (code[k] === "(") {
        type = "func";
      } else if (/^[A-Z]/.test(word)) {
        type = "classname";
      }
      // decorator prefix
      tokens.push({ type, v: word }); i = j; continue;
    }
    // decorator @
    if (code[i] === "@" && /[a-zA-Z_]/.test(code[i+1]||"")) {
      tokens.push({ type: "decorator", v: "@" }); i++; continue;
    }
    // operator / punctuation
    const two = code.slice(i, i+2);
    if (["**","//","==","!=","<=",">=","->","+=","-=","*=","/=","//=","**=","%=","&=","|=","^=","<<",">>"].includes(two)) {
      tokens.push({ type: "op", v: two }); i += 2; continue;
    }
    if ("+-*/%=<>!&|^~".includes(code[i])) {
      tokens.push({ type: "op", v: code[i] }); i++; continue;
    }
    if ("()[]{},.:;".includes(code[i])) {
      tokens.push({ type: "punct", v: code[i] }); i++; continue;
    }
    tokens.push({ type: "text", v: code[i] }); i++;
  }
  return tokens;
}

// VS Code Dark+ color map
const TOKEN_COLOR = {
  keyword:   "#569CD6",   // blue
  kw_class:  "#569CD6",
  builtin:   "#4EC9B0",   // teal
  comment:   "#6A9955",   // green
  string:    "#CE9178",   // orange-brown
  number:    "#B5CEA8",   // light green
  func:      "#DCDCAA",   // yellow
  classname: "#4EC9B0",   // teal
  decorator: "#C586C0",   // purple
  op:        "#D4D4D4",
  punct:     "#D4D4D4",
  ident:     "#9CDCFE",   // light blue
  text:      "#D4D4D4",
  nl:        "",
};

function PythonHighlight({ code }) {
  const tokens = useMemo(() => tokenizePython(code || ""), [code]);
  return (
    <code style={{ fontFamily: "'JetBrains Mono','Fira Code','Cascadia Code',Consolas,monospace", fontSize: 14, lineHeight: 1.65, letterSpacing: "0.25px" }}>
      {tokens.map((t, i) =>
        t.type === "nl"
          ? <br key={i} />
          : <span key={i} style={{ color: TOKEN_COLOR[t.type] || "#D4D4D4" }}>{t.v}</span>
      )}
    </code>
  );
}

/* ---------------------------------------------------------------------------
   SYMBOL TOOLBAR — barre d'insertion de symboles (minimaliste, VS Code style)
   --------------------------------------------------------------------------- */
const TOOLBAR_SYMBOLS = [
  { s: "()", title: "Parenthèses ( )", cur: 1 },
  { s: "[]", title: "Crochets [ ]", cur: 1 },
  { s: "{}", title: "Accolades { }", cur: 1 },
  { s: "    ", title: "Indentation (4 espaces)", cur: 4, label: "⇥" },
  { s: ",", title: "Virgule" },
  { s: ".", title: "Point" },
  { s: ":", title: "Deux-points" },
  { s: ";", title: "Point-virgule" },
  { s: '""', title: 'Guillemets doubles "…"', cur: 1 },
  { s: "''", title: "Guillemets simples '…'", cur: 1 },
  { s: "->", title: "Flèche droite →" },
  { s: "<-", title: "Flèche gauche ←" },
  { s: "+", title: "Addition" },
  { s: "*", title: "Multiplication" },
  { s: "/", title: "Division" },
  { s: "=", title: "Affectation" },
  { s: "!=", title: "Différent de" },
  { s: "<", title: "Inférieur à" },
  { s: ">", title: "Supérieur à" },
];

function SymbolToolbar({ textareaRef, onInsert }) {
  const insert = (sym) => {
    if (!textareaRef.current) return;
    const ta = textareaRef.current;
    const start = ta.selectionStart, end = ta.selectionEnd;
    const before = ta.value.slice(0, start), after = ta.value.slice(end);
    const cursorOffset = sym.cur !== undefined ? sym.cur : sym.s.length;
    const newVal = before + sym.s + after;
    onInsert(newVal, start + cursorOffset);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + cursorOffset, start + cursorOffset);
    });
  };

  return (
    <div style={{
      background: "#252526",
      borderBottom: "1px solid #3c3c3c",
      padding: "5px 10px",
      display: "flex",
      alignItems: "center",
      gap: 4,
      flexWrap: "wrap",
    }}>
      {/* Label discret */}
      <span style={{
        fontSize: 10, color: "#555", fontFamily: "JetBrains Mono,monospace",
        textTransform: "uppercase", letterSpacing: "0.07em", marginRight: 4,
        flexShrink: 0,
      }}>Insérer</span>

      {/* Séparateur */}
      <div style={{ width: 1, height: 16, background: "#3c3c3c", marginRight: 2, flexShrink: 0 }} />

      {TOOLBAR_SYMBOLS.map((sym, i) => (
        <button
          key={i}
          title={sym.title}
          onClick={() => insert(sym)}
          style={{
            padding: "3px 8px",
            minWidth: 30,
            borderRadius: 5,
            border: "1px solid #3c3c3c",
            background: "#2d2d30",
            color: "#DCDCAA",
            fontSize: 13,
            fontFamily: "'JetBrains Mono','Fira Code',Consolas,monospace",
            cursor: "pointer",
            transition: "background 0.12s, border-color 0.12s, color 0.12s, transform 0.1s",
            lineHeight: 1.3,
            userSelect: "none",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(0,122,204,0.18)";
            e.currentTarget.style.borderColor = "#007ACC";
            e.currentTarget.style.color = "#9CDCFE";
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "#2d2d30";
            e.currentTarget.style.borderColor = "#3c3c3c";
            e.currentTarget.style.color = "#DCDCAA";
            e.currentTarget.style.transform = "none";
          }}
          onMouseDown={e => { e.currentTarget.style.transform = "scale(0.93)"; }}
          onMouseUp={e => { e.currentTarget.style.transform = "translateY(-1px)"; }}
        >
          {sym.label || sym.s}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   VS CODE EDITOR — éditeur avec highlight overlay, numéros de ligne, toolbar
   --------------------------------------------------------------------------- */
function VscodeEditor({ value, onChange }) {
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);
  const gutterRef = useRef(null);
  const [activeLine, setActiveLine] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const lines = (value || "").split("\n");
  const lineCount = Math.max(lines.length, 10);

  const editorFont = "'JetBrains Mono','Fira Code','Cascadia Code',Consolas,monospace";
  const editorFontSize = 14;
  const lineH = 1.7;
  const lineHeightPx = editorFontSize * lineH;
  const editorPaddingV = 14;
  const editorPaddingH = 16;

  // Sync scroll between textarea, highlight layer, and gutter
  const syncScroll = () => {
    if (!textareaRef.current) return;
    const { scrollTop, scrollLeft } = textareaRef.current;
    if (highlightRef.current) {
      highlightRef.current.scrollTop  = scrollTop;
      highlightRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  const updateActiveLine = (ta) => {
    const text = ta.value.slice(0, ta.selectionStart);
    setActiveLine(text.split("\n").length - 1);
  };

  const handleKeyDown = (e) => {
    const ta = textareaRef.current;
    if (!ta) return;
    // Tab → insert 4 spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const start = ta.selectionStart, end = ta.selectionEnd;
      const indent = "    ";
      const newVal = value.slice(0, start) + indent + value.slice(end);
      onChange(newVal);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + indent.length;
        updateActiveLine(ta);
      });
    }
    // Enter → auto-indent
    if (e.key === "Enter") {
      e.preventDefault();
      const start = ta.selectionStart;
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const indent = currentLine.match(/^(\s*)/)[1];
      const extraIndent = /:\s*$/.test(currentLine.trim()) ? "    " : "";
      const ins = "\n" + indent + extraIndent;
      const newVal = value.slice(0, start) + ins + value.slice(ta.selectionEnd);
      onChange(newVal);
      requestAnimationFrame(() => {
        const pos = start + ins.length;
        ta.selectionStart = ta.selectionEnd = pos;
        updateActiveLine(ta);
      });
    }
  };

  const handleInsert = (newVal, cursorPos) => {
    onChange(newVal);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = cursorPos;
        updateActiveLine(textareaRef.current);
      }
    });
  };

  // Highlight: build the highlighted pre content with trailing newline for height matching
  const highlighted = (value || "") + (value && value.endsWith("\n") ? " " : "");

  return (
    <div style={{
      background: "#1E1E1E",
      borderRadius: "0 0 8px 8px",
      transition: "box-shadow 0.2s",
      boxShadow: isFocused ? "inset 0 0 0 1px rgba(0,122,204,0.5)" : "none",
    }}>
      <SymbolToolbar textareaRef={textareaRef} onInsert={handleInsert} />

      {/* Editor row: gutter + code area */}
      <div style={{ display: "flex", position: "relative", minHeight: 240 }}>

        {/* Line numbers gutter — scrolls with the textarea */}
        <div
          ref={gutterRef}
          style={{
            flexShrink: 0,
            width: 52,
            background: "#1E1E1E",
            borderRight: "1px solid #2a2a2a",
            paddingTop: editorPaddingV,
            paddingBottom: editorPaddingV,
            overflowY: "hidden",
            userSelect: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
          }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} style={{
              fontFamily: editorFont,
              fontSize: editorFontSize,
              lineHeight: lineH,
              height: lineHeightPx,
              color: i === activeLine ? "#c6c6c6" : "#3e3e3e",
              paddingRight: 10,
              paddingLeft: 6,
              background: i === activeLine ? "rgba(255,255,255,0.035)" : "transparent",
              width: "100%",
              textAlign: "right",
              flexShrink: 0,
              transition: "color 0.1s, background 0.1s",
            }}>{i + 1}</div>
          ))}
        </div>

        {/* Code layer */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

          {/* Active line highlight band */}
          <div style={{
            position: "absolute",
            left: 0,
            right: 0,
            pointerEvents: "none",
            zIndex: 1,
            top: `calc(${editorPaddingV}px + ${activeLine} * ${lineHeightPx}px)`,
            height: lineHeightPx,
            background: "rgba(255,255,255,0.045)",
            borderLeft: "2px solid rgba(0,122,204,0.45)",
            transition: "top 0.08s ease",
          }} />

          {/* Syntax highlight overlay (pre) */}
          <pre
            ref={highlightRef}
            aria-hidden="true"
            style={{
              position: "absolute", inset: 0, margin: 0,
              padding: `${editorPaddingV}px ${editorPaddingH}px`,
              paddingLeft: 14,
              fontFamily: editorFont,
              fontSize: editorFontSize,
              lineHeight: lineH,
              letterSpacing: "0.25px",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
              overflowX: "auto",
              overflowY: "auto",
              pointerEvents: "none",
              zIndex: 2,
              color: "transparent",
              background: "transparent",
            }}
          >
            <PythonHighlight code={highlighted} />
          </pre>

          {/* The real transparent textarea */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={e => { onChange(e.target.value); updateActiveLine(e.target); }}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            onSelect={e => updateActiveLine(e.target)}
            onClick={e => updateActiveLine(e.target)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={"# Écrivez votre code Python ici…\n"}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            style={{
              position: "relative",
              zIndex: 3,
              width: "100%",
              minHeight: 240,
              padding: `${editorPaddingV}px ${editorPaddingH}px`,
              paddingLeft: 14,
              fontFamily: editorFont,
              fontSize: editorFontSize,
              lineHeight: lineH,
              letterSpacing: "0.25px",
              background: "transparent",
              color: "transparent",
              caretColor: "#AEAFAD",
              border: "none",
              resize: "vertical",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
              outline: "none",
              display: "block",
            }}
          />
        </div>
      </div>

      {/* Status bar */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "4px 14px",
        background: isFocused ? "#007ACC" : "#0e6599",
        borderRadius: "0 0 8px 8px",
        fontSize: 11,
        fontFamily: "JetBrains Mono,monospace",
        color: "#fff",
        transition: "background 0.2s",
        userSelect: "none",
      }}>
        <span style={{ opacity: 0.9, display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ fontSize: 9, opacity: 0.7 }}>●</span> Python 3
        </span>
        <span style={{ opacity: 0.75 }}>Ln {activeLine + 1} · Col {
          (() => {
            if (!textareaRef.current) return 1;
            const text = (value || "").slice(0, textareaRef.current.selectionStart || 0);
            const lastNl = text.lastIndexOf("\n");
            return text.length - lastNl;
          })()
        }</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   RICH TEXT EDITOR — éditeur de texte enrichi (Google Docs / Notion style)
   --------------------------------------------------------------------------- */

const RICH_TEXT_SYMBOLS = [
  { s: "()", label: "()" }, { s: "[]", label: "[]" }, { s: "{}", label: "{}" },
  { s: "→", label: "→" }, { s: "←", label: "←" },
  { s: "√", label: "√" }, { s: "∑", label: "∑" }, { s: "×", label: "×" },
  { s: "÷", label: "÷" }, { s: "≤", label: "≤" }, { s: "≥", label: "≥" },
  { s: "≠", label: "≠" },
];

const RICH_EDITOR_STYLES = `
  .rich-editor-content {
    min-height: 200px;
    padding: 18px 24px;
    outline: none;
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    font-size: 15px;
    line-height: 1.8;
    color: #D4D4D4;
    background: #1E1E1E;
    caret-color: #AEAFAD;
    word-break: break-word;
  }
  .rich-editor-content:empty::before {
    content: attr(data-placeholder);
    color: #555;
    pointer-events: none;
    font-style: italic;
  }
  .rich-editor-content h1 { font-size: 1.75em; font-weight: 700; color: #9CDCFE; margin: 0.6em 0 0.3em; }
  .rich-editor-content h2 { font-size: 1.4em;  font-weight: 600; color: #9CDCFE; margin: 0.5em 0 0.25em; }
  .rich-editor-content h3 { font-size: 1.15em; font-weight: 600; color: #9CDCFE; margin: 0.4em 0 0.2em; }
  .rich-editor-content ul { padding-left: 1.6em; margin: 0.4em 0; list-style: disc; }
  .rich-editor-content ol { padding-left: 1.6em; margin: 0.4em 0; list-style: decimal; }
  .rich-editor-content li { margin: 0.15em 0; }
  .rich-editor-content blockquote {
    border-left: 3px solid #007ACC;
    margin: 0.6em 0;
    padding: 0.3em 0 0.3em 1em;
    color: #9CDCFE;
    background: rgba(0,122,204,0.07);
    border-radius: 0 4px 4px 0;
  }
  .rich-editor-content p { margin: 0.25em 0; }
  .rich-editor-content b, .rich-editor-content strong { color: #fff; }
  .rich-editor-content ::selection { background: #264F78; }

  @media print {
    .rich-editor-content {
      color: #1e293b !important;
      background: transparent !important;
    }
    .rich-editor-content h1, .rich-editor-content h2, .rich-editor-content h3 { color: #1e293b !important; }
    .rich-editor-content blockquote { color: #475569 !important; background: #f1f5f9 !important; }
  }
`;

function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const isUpdating = useRef(false);

  // Sync HTML from external value into contentEditable (only when value changes externally)
  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== (value || "")) {
      isUpdating.current = true;
      editorRef.current.innerHTML = value || "";
      isUpdating.current = false;
    }
  }, [value]);

  const emitChange = () => {
    if (!editorRef.current || isUpdating.current) return;
    onChange(editorRef.current.innerHTML);
  };

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const insertSymbol = (sym) => {
    editorRef.current?.focus();
    document.execCommand("insertText", false, sym);
    emitChange();
  };

  const isActive = (cmd) => {
    try { return document.queryCommandState(cmd); } catch (_) { return false; }
  };

  const toolbarDivider = () => (
    <div style={{ width: 1, height: 20, background: "#3c3c3c", margin: "0 2px", flexShrink: 0 }} />
  );

  const TBtn = ({ onClick, title, active, children }) => (
    <button
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      title={title}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 30, height: 28, borderRadius: 5, border: "none",
        background: active ? "rgba(0,122,204,0.25)" : "transparent",
        color: active ? "#9CDCFE" : "#9a9a9a",
        cursor: "pointer", flexShrink: 0,
        transition: "background 0.12s, color 0.12s",
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = "rgba(255,255,255,0.07)";
          e.currentTarget.style.color = "#D4D4D4";
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = "#9a9a9a";
        }
      }}
    >
      {children}
    </button>
  );

  const [, forceUpdate] = useState(0);
  const refreshActive = () => forceUpdate(n => n + 1);

  return (
    <div>
      <style>{RICH_EDITOR_STYLES}</style>

      {/* ── Toolbar ── */}
      <div style={{
        background: "#252526",
        borderBottom: "1px solid #3c3c3c",
        padding: "5px 10px",
        display: "flex",
        alignItems: "center",
        gap: 2,
        flexWrap: "wrap",
      }}>
        {/* Undo / Redo */}
        <TBtn onClick={() => exec("undo")} title="Annuler (Ctrl+Z)"><Undo2 size={14}/></TBtn>
        <TBtn onClick={() => exec("redo")} title="Rétablir (Ctrl+Y)"><Redo2 size={14}/></TBtn>

        {toolbarDivider()}

        {/* Format texte */}
        <TBtn onClick={() => { exec("bold"); refreshActive(); }} title="Gras (Ctrl+B)" active={isActive("bold")}><Bold size={14}/></TBtn>
        <TBtn onClick={() => { exec("italic"); refreshActive(); }} title="Italique (Ctrl+I)" active={isActive("italic")}><Italic size={14}/></TBtn>
        <TBtn onClick={() => { exec("underline"); refreshActive(); }} title="Souligné (Ctrl+U)" active={isActive("underline")}><Underline size={14}/></TBtn>
        <TBtn onClick={() => { exec("strikeThrough"); refreshActive(); }} title="Barré" active={isActive("strikeThrough")}><Strikethrough size={14}/></TBtn>

        {toolbarDivider()}

        {/* Titres */}
        <TBtn onClick={() => exec("formatBlock", "<h1>")} title="Titre 1"><Heading1 size={14}/></TBtn>
        <TBtn onClick={() => exec("formatBlock", "<h2>")} title="Titre 2"><Heading2 size={14}/></TBtn>
        <TBtn onClick={() => exec("formatBlock", "<h3>")} title="Titre 3"><Heading3 size={14}/></TBtn>

        {toolbarDivider()}

        {/* Listes */}
        <TBtn onClick={() => exec("insertUnorderedList")} title="Liste à puces" active={isActive("insertUnorderedList")}><List size={14}/></TBtn>
        <TBtn onClick={() => exec("insertOrderedList")} title="Liste numérotée" active={isActive("insertOrderedList")}><ListOrdered size={14}/></TBtn>
        <TBtn onClick={() => exec("formatBlock", "<blockquote>")} title="Citation"><Quote size={14}/></TBtn>

        {toolbarDivider()}

        {/* Alignements */}
        <TBtn onClick={() => exec("justifyLeft")} title="Aligner à gauche" active={isActive("justifyLeft")}><AlignLeft size={14}/></TBtn>
        <TBtn onClick={() => exec("justifyCenter")} title="Centrer" active={isActive("justifyCenter")}><AlignCenter size={14}/></TBtn>
        <TBtn onClick={() => exec("justifyRight")} title="Aligner à droite" active={isActive("justifyRight")}><AlignRight size={14}/></TBtn>
        <TBtn onClick={() => exec("justifyFull")} title="Justifier" active={isActive("justifyFull")}><AlignJustify size={14}/></TBtn>

        {toolbarDivider()}

        {/* Symboles */}
        <span style={{ fontSize: 10, color: "#555", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.06em", marginLeft: 2, marginRight: 2, flexShrink: 0 }}>∑</span>
        {RICH_TEXT_SYMBOLS.map((sym, i) => (
          <button
            key={i}
            title={`Insérer ${sym.label}`}
            onMouseDown={e => { e.preventDefault(); insertSymbol(sym.s); }}
            style={{
              padding: "2px 6px", borderRadius: 4,
              border: "1px solid #3c3c3c",
              background: "#2d2d30",
              color: "#DCDCAA",
              fontSize: 12,
              fontFamily: "'JetBrains Mono',monospace",
              cursor: "pointer",
              transition: "background 0.1s, border-color 0.1s",
              lineHeight: 1.4,
              flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,122,204,0.18)"; e.currentTarget.style.borderColor = "#007ACC"; e.currentTarget.style.color = "#9CDCFE"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#2d2d30"; e.currentTarget.style.borderColor = "#3c3c3c"; e.currentTarget.style.color = "#DCDCAA"; }}
          >{sym.label}</button>
        ))}
      </div>

      {/* ── Éditable ── */}
      <div
        ref={editorRef}
        className="rich-editor-content"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Rédigez votre réponse (calculs, justification, raisonnement)…"
        onInput={emitChange}
        onKeyUp={refreshActive}
        onMouseUp={refreshActive}
      />
    </div>
  );
}

/* ---------------------------------------------------------------------------
   ANSWER ZONE — onglets Texte / Code
   --------------------------------------------------------------------------- */
function AnswerZone({value,onChange}){
  const [tab,setTab]=useState("text");

  const tabStyle=(active)=>({
    display:"flex",alignItems:"center",gap:6,padding:"9px 16px",
    fontSize:13,fontWeight:500,cursor:"pointer",border:"none",
    borderBottom:active?"2px solid var(--vsc-blue)":"2px solid transparent",
    background:active?"var(--vsc-bg)":"var(--vsc-header)",
    color:active?"var(--vsc-text)":"#858585",transition:"all 0.15s",
  });

  return(
    <div style={{borderRadius:8,border:"1px solid var(--vsc-border)",overflow:"hidden",background:"var(--vsc-bg)"}}>
      <div style={{display:"flex",borderBottom:"1px solid var(--vsc-border)",background:"var(--vsc-header)"}}>
        <button onClick={()=>setTab("text")} style={tabStyle(tab==="text")}><PenLine size={13}/>Réponse rédigée</button>
        <button onClick={()=>setTab("code")} style={tabStyle(tab==="code")}><Code2 size={13}/>Éditeur Python</button>
        <span style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:5,padding:"0 14px",fontSize:12,color:"var(--vsc-teal)"}}><Save size={11}/>sauvegarde auto</span>
      </div>
      {tab==="text"?(
        <RichTextEditor
          value={value.text || ""}
          onChange={html => onChange({...value, text: html})}
        />
      ):(
        <VscodeEditor
          value={value.code||""}
          onChange={code=>onChange({...value,code})}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   7bis. DYNAMIC WORKSPACE BLOCKS (espaces de travail dynamiques)
   --------------------------------------------------------------------------- */

function makeBlockId() {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function WorkspaceBlockTypePicker({ onPick }) {
  const btnStyle = {
    display: "flex", alignItems: "center", gap: 8, padding: "12px 18px",
    borderRadius: 8, border: "1px solid var(--vsc-border)", background: "var(--vsc-header)",
    color: "var(--vsc-text)", cursor: "pointer", fontSize: 13, fontWeight: 600,
    transition: "all .15s", flex: 1, justifyContent: "center",
  };
  return (
    <div style={{ borderRadius: 8, border: "1px dashed var(--vsc-border)", padding: 16, background: "var(--vsc-bg)" }}>
      <p style={{ margin: "0 0 12px", fontSize: 12, color: "#858585", fontFamily: "JetBrains Mono,monospace" }}>
        Choisissez le type de ce nouvel espace :
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          style={btnStyle}
          onClick={() => onPick("text")}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--vsc-blue)"; e.currentTarget.style.color = "var(--vsc-blue)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--vsc-border)"; e.currentTarget.style.color = "var(--vsc-text)"; }}>
          <PenLine size={14} /> Espace Texte
        </button>
        <button
          style={btnStyle}
          onClick={() => onPick("code")}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--vsc-teal)"; e.currentTarget.style.color = "var(--vsc-teal)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--vsc-border)"; e.currentTarget.style.color = "var(--vsc-text)"; }}>
          <Code2 size={14} /> Espace Code Python
        </button>
      </div>
    </div>
  );
}

function WorkspaceBlockItem({ block, index, onChange, onRemove }) {
  const [open, setOpen] = useState(true);
  const isText = block.type === "text";

  return (
    <section style={{ borderRadius: 10, background: "var(--vsc-sidebar)", border: "1px solid var(--vsc-border)", marginBottom: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.3)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 18px", borderBottom: open ? "1px solid var(--vsc-border)" : "none", background: "var(--vsc-header)" }}>
        <span style={{ color: isText ? "var(--vsc-blue)" : "var(--vsc-teal)" }}>{isText ? <PenLine size={15} /> : <Code2 size={15} />}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--vsc-text)", flex: 1 }}>
          Bloc {index + 1} <span style={{ fontSize: 11, color: "#858585", fontFamily: "JetBrains Mono,monospace", marginLeft: 6 }}>
            {isText ? "Espace Texte" : "Espace Code Python"}
          </span>
        </span>
        <button
          onClick={() => setOpen(o => !o)}
          title={open ? "Réduire" : "Agrandir"}
          style={{ background: "none", border: "none", color: "#858585", cursor: "pointer", display: "flex", padding: 4, transition: "transform .2s", transform: open ? "rotate(0deg)" : "rotate(-90deg)" }}>
          <ChevronDown size={14} />
        </button>
        <button
          onClick={() => onRemove(block.id)}
          title="Supprimer ce bloc"
          style={{ background: "none", border: "none", color: "#858585", cursor: "pointer", display: "flex", padding: 4 }}
          onMouseEnter={e => e.currentTarget.style.color = "var(--vsc-red)"}
          onMouseLeave={e => e.currentTarget.style.color = "#858585"}>
          <X size={14} />
        </button>
      </div>
      {open && (
        <div style={{ padding: 0 }}>
          {isText ? (
            <RichTextEditor
              value={block.text || ""}
              onChange={html => onChange(block.id, { text: html })}
            />
          ) : (
            <VscodeEditor
              value={block.code || ""}
              onChange={code => onChange(block.id, { code })}
            />
          )}
        </div>
      )}
    </section>
  );
}

function WorkspaceBlocksSection({ blocks, setBlocks }) {
  const [picking, setPicking] = useState(false);

  const addBlock = (type) => {
    const block = { id: makeBlockId(), type, text: "", code: "" };
    setBlocks(prev => [...(prev || []), block]);
    setPicking(false);
  };
  const updateBlock = (id, patch) => setBlocks(prev => (prev || []).map(b => b.id === id ? { ...b, ...patch } : b));
  const removeBlock = (id) => setBlocks(prev => (prev || []).filter(b => b.id !== id));

  return (
    <div>
      <p style={{ fontSize: 13, color: "#858585", lineHeight: 1.7, margin: "0 0 16px" }}>
        Ajoutez autant d'espaces de travail libres que nécessaire — texte enrichi avec formules, ou éditeur Python. Chaque bloc est numéroté automatiquement et son contenu est sauvegardé en continu.
      </p>
      {(blocks || []).map((block, i) => (
        <WorkspaceBlockItem key={block.id} block={block} index={i} onChange={updateBlock} onRemove={removeBlock} />
      ))}
      {picking ? (
        <WorkspaceBlockTypePicker onPick={addBlock} />
      ) : (
        <button
          onClick={() => setPicking(true)}
          title="Ajouter un nouvel espace de travail"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            width: "100%", padding: "14px", borderRadius: 8,
            border: "1px dashed var(--vsc-border)", background: "transparent",
            color: "var(--vsc-blue)", cursor: "pointer", fontSize: 13, fontWeight: 700,
            transition: "all .15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,122,204,0.06)"; e.currentTarget.style.borderColor = "var(--vsc-blue)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "var(--vsc-border)"; }}>
          + Ajouter un espace de travail
        </button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   8. QUIZ BLOCK
   --------------------------------------------------------------------------- */

function QuizBlock({exoId,answers,setAnswers}){
  const questions=QUIZZES[exoId], ans=answers[exoId]||{};
  const setAns=(qi,val)=>setAnswers({...answers,[exoId]:{...ans,[qi]:val}});

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {questions.map((q,qi)=>{
        const given=ans[qi], answered=given!==undefined, isCorrect=given===q.correct;
        return(
          <div key={qi} style={{borderRadius:10,border:`1px solid ${answered?(isCorrect?"rgba(78,201,176,0.5)":"rgba(244,71,71,0.5)"):"var(--vsc-border)"}`,padding:16,background:"var(--vsc-sidebar)",transition:"border-color 0.2s"}}>
            <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:12}}>
              <span style={{flexShrink:0,width:24,height:24,borderRadius:"50%",background:"var(--vsc-blue)",color:"#fff",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"JetBrains Mono,monospace"}}>{qi+1}</span>
              <p style={{margin:0,fontSize:14,color:"var(--vsc-text)",lineHeight:1.65}}>{q.q}</p>
            </div>
            {q.type==="qcm"?(
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {q.options.map((opt,oi)=>(
                  <button key={oi} disabled={answered} onClick={()=>setAns(qi,oi)}
                    style={{textAlign:"left",padding:"9px 12px",borderRadius:6,fontSize:13,border:`1px solid ${answered&&oi===q.correct?"rgba(78,201,176,0.6)":answered&&oi===given&&oi!==q.correct?"rgba(244,71,71,0.6)":"var(--vsc-border)"}`,background:answered&&oi===q.correct?"rgba(78,201,176,0.08)":answered&&oi===given&&oi!==q.correct?"rgba(244,71,71,0.08)":"var(--vsc-bg)",color:"var(--vsc-text)",cursor:answered?"default":"pointer",transition:"all 0.15s",fontFamily:"JetBrains Mono,monospace"}}>
                    {opt}
                  </button>
                ))}
              </div>
            ):(
              <div style={{display:"flex",gap:8}}>
                {[true,false].map(v=>(
                  <button key={String(v)} disabled={answered} onClick={()=>setAns(qi,v)}
                    style={{padding:"9px 20px",borderRadius:6,fontSize:13,fontWeight:600,border:`1px solid ${answered&&v===q.correct?"rgba(78,201,176,0.6)":answered&&v===given&&v!==q.correct?"rgba(244,71,71,0.6)":"var(--vsc-border)"}`,background:answered&&v===q.correct?"rgba(78,201,176,0.08)":answered&&v===given&&v!==q.correct?"rgba(244,71,71,0.08)":"var(--vsc-bg)",color:"var(--vsc-text)",cursor:answered?"default":"pointer",transition:"all 0.15s"}}>
                    {v?"Vrai":"Faux"}
                  </button>
                ))}
              </div>
            )}
            {answered&&(
              <div style={{marginTop:12,borderRadius:6,padding:"10px 14px",fontSize:13,display:"flex",gap:8,background:isCorrect?"rgba(78,201,176,0.08)":"rgba(244,71,71,0.08)",border:`1px solid ${isCorrect?"rgba(78,201,176,0.3)":"rgba(244,71,71,0.3)"}`,color:isCorrect?"#4EC9B0":"#F44747",animation:"fadein .25s ease"}}>
                {isCorrect?<CheckCircle2 size={15} style={{flexShrink:0,marginTop:1}}/>:<XCircle size={15} style={{flexShrink:0,marginTop:1}}/>}
                <span>{isCorrect?"Correct ! ":"Pas tout à fait. "}{q.explain}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   ERROR CHART
   --------------------------------------------------------------------------- */

function ErrorChart({exo,traj}){
  if(!exo.critical) return null;
  const data=traj.steps.map(s=>({iter:s.iter,erreur:Math.max(1e-12,norm(sub(s.x,exo.critical)))}));
  return(
    <div style={{borderRadius:10,border:"1px solid var(--vsc-border)",padding:14,background:"var(--vsc-sidebar)"}}>
      <h4 style={{margin:"0 0 10px",fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",color:"var(--vsc-text2)",fontFamily:"JetBrains Mono,monospace"}}>‖xₖ − x*‖ (échelle log) — vitesse de convergence</h4>
      <ResponsiveContainer width="100%" height={130}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.15} stroke="var(--vsc-border)"/>
          <XAxis dataKey="iter" tick={{fontSize:10,fill:"#858585",fontFamily:"JetBrains Mono,monospace"}}/>
          <YAxis scale="log" domain={["auto","auto"]} tick={{fontSize:10,fill:"#858585",fontFamily:"JetBrains Mono,monospace"}}/>
          <Tooltip formatter={v=>Number(v).toExponential(2)} contentStyle={{background:"var(--vsc-header)",border:"1px solid var(--vsc-border)",borderRadius:6,color:"var(--vsc-text)",fontFamily:"JetBrains Mono,monospace",fontSize:12}}/>
          <Line type="monotone" dataKey="erreur" stroke={exo.color} strokeWidth={2} dot={false}/>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   VS SECTION CARD
   --------------------------------------------------------------------------- */

function VsSection({icon,title,children,collapsible=false,defaultOpen=true,accentColor="var(--vsc-blue)",badge}){
  const [open,setOpen]=useState(defaultOpen);
  return(
    <section style={{borderRadius:10,background:"var(--vsc-sidebar)",border:"1px solid var(--vsc-border)",marginBottom:14,boxShadow:"0 2px 12px rgba(0,0,0,0.3)",overflow:"hidden"}}>
      <div onClick={collapsible?()=>setOpen(o=>!o):undefined}
        style={{display:"flex",alignItems:"center",gap:10,padding:"13px 18px",borderBottom:open?"1px solid var(--vsc-border)":"none",cursor:collapsible?"pointer":"default",background:"var(--vsc-header)",userSelect:"none"}}>
        <span style={{color:accentColor}}>{icon}</span>
        <span style={{fontSize:14,fontWeight:600,color:"var(--vsc-text)",flex:1}}>{title}</span>
        {collapsible&&(
          <span style={{color:"#858585",display:"flex",transition:"transform 0.2s",transform:open?"rotate(0deg)":"rotate(-90deg)"}}>
            <ChevronDown size={14}/>
          </span>
        )}
      </div>
      {open?(
        <div style={{padding:"18px 20px",animation:collapsible?"slidedown .25s cubic-bezier(.16,1,.3,1)":"none"}}>{children}</div>
      ):(
        collapsible&&(
          <button onClick={()=>setOpen(true)}
            style={{width:"100%",padding:"11px 20px",background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:8,fontSize:13,color:"#858585",textAlign:"left",transition:"color 0.15s"}}
            onMouseEnter={e=>e.currentTarget.style.color="var(--vsc-blue)"} onMouseLeave={e=>e.currentTarget.style.color="#858585"}>
            <BookOpen size={13}/>{badge||"📘 Voir le rappel du cours"}
          </button>
        )
      )}
    </section>
  );
}

/* ---------------------------------------------------------------------------
   9. EXERCISE PAGE
   --------------------------------------------------------------------------- */

function ExercisePage({exo,state,setState,onBack}){
  const [methodTab,setMethodTab]=useState(exo.id==="ex7"?"compare":"newton");
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [speed,setSpeed]=useState(1);

  const trajectories=useMemo(()=>{
    const ns=runNewton(exo.f,exo.x0);
    if(exo.id==="ex7") return [{label:"Newton",steps:ns},{label:"BFGS",steps:runQuasiNewton(exo.f,exo.x0,"BFGS")},{label:"DFP",steps:runQuasiNewton(exo.f,exo.x0,"DFP")}];
    return [{label:"Newton",steps:ns}];
  },[exo]);

  const cpuTimes=useMemo(()=>{const o={};trajectories.forEach(t=>{o[t.label]=(t.steps.length*0.02).toFixed(2);}); return o;},[trajectories]);
  const activeTraj=trajectories.find(t=>t.label.toLowerCase().includes(methodTab))||trajectories[0];

  useEffect(()=>{setIndex(0);setPlaying(false);},[exo.id]);

  const answers=state.answers[exo.id]||{q1:{text:"",code:""},q2:{text:"",code:""},q3:{text:"",code:""},q4:{text:"",code:""}};
  const updateAnswer=(key,val)=>setState(s=>({...s,answers:{...s.answers,[exo.id]:{...answers,[key]:val}}}));
  const setQuizAnswers=(next)=>setState(s=>({...s,quiz:next}));

  const quizDone=QUIZZES[exo.id].every((_,qi)=>(state.quiz[exo.id]||{})[qi]!==undefined);
  const quizScore=QUIZZES[exo.id].reduce((acc,q,qi)=>{const g=(state.quiz[exo.id]||{})[qi]; return acc+(g===q.correct?1:0);},0);

  const questionMeta=[
    {label:"Calcul du gradient & points critiques",difficulty:"Facile",time:"10 min"},
    {label:"Algorithme de Newton (ou quasi-Newton)",difficulty:"Moyen",time:"20 min"},
    {label:"Analyse de la Hessienne / convergence",difficulty:"Moyen",time:"15 min"},
    {label:"Visualisation & interprétation",difficulty:"Difficile",time:"15 min"},
  ];
  const diffColor={Facile:"#4EC9B0",Moyen:"#DCDCAA",Difficile:"#CE9178"};

  return(
    <div style={{maxWidth:900,margin:"0 auto",padding:"0 20px 80px",animation:"fadein .35s cubic-bezier(.16,1,.3,1)"}}>
      <button onClick={onBack}
        style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:"#858585",cursor:"pointer",fontSize:13,padding:"20px 0 14px",transition:"color 0.15s"}}
        onMouseEnter={e=>e.currentTarget.style.color="var(--vsc-blue)"} onMouseLeave={e=>e.currentTarget.style.color="#858585"}>
        <ChevronLeft size={15}/>Retour aux exercices
      </button>

      {/* Header */}
      <div style={{borderRadius:12,padding:"22px 26px",marginBottom:16,background:`linear-gradient(135deg, ${exo.color}1A, ${exo.color}0D)`,border:`1px solid ${exo.color}44`,animation:"fadein .3s ease"}}>
        <div style={{fontSize:11,textTransform:"uppercase",letterSpacing:"0.12em",color:exo.color,fontWeight:600,marginBottom:6,fontFamily:"JetBrains Mono,monospace"}}>Exercice {exo.num}</div>
        <h1 style={{margin:"0 0 12px",fontSize:21,fontWeight:700,color:"var(--vsc-text)"}}>{exo.title}</h1>
        <div style={{display:"inline-block",fontFamily:"JetBrains Mono,monospace",fontSize:14,padding:"6px 14px",borderRadius:6,background:"rgba(0,0,0,0.4)",border:"1px solid rgba(255,255,255,0.06)",color:"var(--vsc-teal)"}}>
          <Latex>{exo.fLatex}</Latex>
        </div>
      </div>

      {/* 1. Course recall — collapsible */}
      <VsSection icon={<BookOpen size={15}/>} title={exo.course.title} collapsible defaultOpen={false} accentColor="var(--vsc-blue)" badge="📘 Voir le rappel du cours">
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {exo.course.points.map((p,i)=>(
            <div key={i} style={{display:"flex",gap:10,fontSize:14,color:"var(--vsc-text)",lineHeight:1.7,padding:"10px 14px",borderRadius:8,background:"rgba(255,255,255,0.025)",border:"1px solid var(--vsc-border)"}}>
              <Lightbulb size={14} style={{flexShrink:0,marginTop:3,color:"#DCDCAA"}}/>
              <span><MathText>{p}</MathText></span>
            </div>
          ))}
        </div>
        <div style={{marginTop:14,borderRadius:8,background:"rgba(244,71,71,0.06)",border:"1px solid rgba(244,71,71,0.22)",padding:"12px 16px"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,color:"#F44747",fontWeight:600,fontSize:13,marginBottom:10}}>
            <AlertTriangle size={13}/>Erreurs fréquentes
          </div>
          <ul style={{margin:0,paddingLeft:18,color:"rgba(244,71,71,0.85)",fontSize:13,lineHeight:1.8}}>
            {exo.course.pitfalls.map((p,i)=>(<li key={i}><MathText>{p}</MathText></li>))}
          </ul>
        </div>
      </VsSection>

      {/* 2. Algorithm */}
      <VsSection icon={<Calculator size={15}/>} title="Algorithme détaillé" accentColor="var(--vsc-teal)">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          {exo.algoSteps.map((s,i)=>(
            <div key={i} style={{borderRadius:8,background:"rgba(255,255,255,0.025)",border:"1px solid var(--vsc-border)",padding:"10px 14px",fontSize:13,color:"var(--vsc-text)",lineHeight:1.65}}>
              <span style={{fontFamily:"JetBrains Mono,monospace",fontSize:11,color:"var(--vsc-blue)",marginRight:6}}>{String(i+1).padStart(2,"0")}.</span>
              <MathText>{s}</MathText>
            </div>
          ))}
        </div>
        <div style={{borderRadius:8,background:"#0d1117",border:"1px solid var(--vsc-border)",overflow:"hidden"}}>
          <div style={{padding:"7px 16px",background:"var(--vsc-header)",borderBottom:"1px solid var(--vsc-border)",display:"flex",alignItems:"center",gap:8,fontSize:12}}>
            <FileCode size={13} style={{color:"var(--vsc-blue)"}}/>
            <span style={{color:"#858585"}}>pseudo-code</span>
          </div>
          <pre style={{margin:0,padding:"16px 20px",fontFamily:"JetBrains Mono,monospace",fontSize:13.5,color:"#c9d1d9",lineHeight:1.7,overflowX:"auto"}}>{exo.pseudocode}</pre>
        </div>
      </VsSection>

      {/* 3. Visualization */}
      <VsSection icon={<TrendingUp size={15}/>} title="Visualisation & simulation interactive" accentColor="var(--vsc-purple)">
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {(exo.id==="ex7"?["newton","bfgs","dfp","compare"]:["newton"]).map(m=>(
            <button key={m} onClick={()=>setMethodTab(m)}
              style={{padding:"7px 16px",borderRadius:6,fontSize:13,fontWeight:600,cursor:"pointer",border:`1px solid ${methodTab===m?"var(--vsc-blue)":"var(--vsc-border)"}`,background:methodTab===m?"var(--vsc-blue)":"var(--vsc-header)",color:methodTab===m?"#fff":"var(--vsc-text)",transition:"all 0.15s",fontFamily:"JetBrains Mono,monospace"}}>
              {m==="compare"?"⚖ Comparer les 3":m.toUpperCase()}
            </button>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <ContourPlot exo={exo} trajectories={methodTab==="compare"?trajectories:[activeTraj]} activeStepIndex={methodTab==="compare"?null:index}/>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {methodTab!=="compare"?(
              <AlgoPlayer steps={activeTraj.steps} index={index} setIndex={setIndex} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed}/>
            ):(
              <div style={{borderRadius:10,border:"1px solid var(--vsc-border)",padding:16,background:"var(--vsc-sidebar)"}}>
                <h4 style={{margin:"0 0 12px",fontSize:13,fontWeight:600,color:"var(--vsc-text2)",fontFamily:"JetBrains Mono,monospace"}}>Comparaison des performances</h4>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {trajectories.map((t,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"var(--vsc-bg)",borderRadius:6,padding:"9px 12px",border:"1px solid var(--vsc-border)",fontSize:13}}>
                      <span style={{fontWeight:600,color:"var(--vsc-text)",fontFamily:"JetBrains Mono,monospace"}}>{t.label}</span>
                      <span style={{fontFamily:"JetBrains Mono,monospace",fontSize:12,color:"#858585"}}>{t.steps.length} itérations · ~{cpuTimes[t.label]} ms</span>
                    </div>
                  ))}
                </div>
                <p style={{fontSize:12,color:"#858585",marginTop:12,lineHeight:1.65}}>Sur cette fonction, aucune méthode ne converge vers un point critique réel.</p>
              </div>
            )}
            <ErrorChart exo={exo} traj={methodTab==="compare"?trajectories[0]:activeTraj}/>
          </div>
        </div>
      </VsSection>

      {/* 4. Questions */}
      <VsSection icon={<ListChecks size={15}/>} title="Questions — à vous de résoudre" accentColor="var(--vsc-yellow)">
        <div style={{display:"flex",flexDirection:"column",gap:22}}>
          {questionMeta.map((qm,qi)=>{
            const key=`q${qi+1}`;
            return(
              <div key={key}>
                <div style={{borderRadius:8,background:"linear-gradient(90deg,rgba(0,122,204,0.07),rgba(0,0,0,0))",border:"1px solid rgba(0,122,204,0.18)",padding:"11px 16px",marginBottom:10}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:6}}>
                    <span style={{padding:"3px 9px",borderRadius:4,background:"var(--vsc-blue)",color:"#fff",fontSize:11,fontWeight:700,fontFamily:"JetBrains Mono,monospace"}}>Q{qi+1}</span>
                    <span style={{padding:"3px 9px",borderRadius:4,background:"var(--vsc-header)",color:diffColor[qm.difficulty],fontSize:11,fontWeight:600,border:`1px solid ${diffColor[qm.difficulty]}44`,fontFamily:"JetBrains Mono,monospace"}}>{qm.difficulty}</span>
                    <span style={{display:"flex",alignItems:"center",gap:4,fontSize:12,color:"#858585"}}><Clock size={11}/>{qm.time}</span>
                  </div>
                  <p style={{margin:0,fontSize:14,color:"var(--vsc-text)",fontWeight:500}}>{qm.label}</p>
                </div>
                <AnswerZone value={answers[key]} onChange={v=>updateAnswer(key,v)}/>
              </div>
            );
          })}
        </div>
      </VsSection>

      {/* 5. Quiz */}
      <VsSection icon={<Trophy size={15}/>} title={`Quiz de validation${quizDone?` — score ${quizScore}/${QUIZZES[exo.id].length}`:""}`} accentColor="#f59e0b">
        <QuizBlock exoId={exo.id} answers={state.quiz} setAnswers={setQuizAnswers}/>
      </VsSection>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   10. DASHBOARD
   --------------------------------------------------------------------------- */

function computeProgress(state){
  let totalQ=0,doneQ=0,totalQuiz=0,correctQuiz=0;
  EXERCISES.forEach(exo=>{
    const ans=state.answers[exo.id]||{};
    ["q1","q2","q3","q4"].forEach(k=>{ totalQ+=1; const a=ans[k]; if(a&&(a.text?.trim()||a.code?.trim())) doneQ+=1; });
    QUIZZES[exo.id].forEach((q,qi)=>{ totalQuiz+=1; const g=(state.quiz[exo.id]||{})[qi]; if(g!==undefined&&g===q.correct) correctQuiz+=1; });
  });
  const quizAnswered=EXERCISES.reduce((acc,exo)=>acc+Object.keys(state.quiz[exo.id]||{}).length,0);
  const pct=Math.round(((doneQ+quizAnswered)/(totalQ+totalQuiz))*100);
  return{totalQ,doneQ,totalQuiz,correctQuiz,quizAnswered,pct:isFinite(pct)?pct:0};
}

function Dashboard({state,setState,onCertificate,onReport}){
  const prog=computeProgress(state);
  const radarData=EXERCISES.map(exo=>{ const ans=state.answers[exo.id]||{}; const done=["q1","q2","q3","q4"].filter(k=>ans[k]&&(ans[k].text?.trim()||ans[k].code?.trim())).length; return{name:`Ex.${exo.num}`,progression:Math.round((done/4)*100)}; });
  const barData=EXERCISES.map(exo=>{ const correct=QUIZZES[exo.id].reduce((a,q,qi)=>a+(((state.quiz[exo.id]||{})[qi]===q.correct)?1:0),0); return{name:`Ex.${exo.num}`,score:correct,total:QUIZZES[exo.id].length}; });
  const allDone=prog.pct>=100;

  const inp={borderRadius:8,border:"1px solid var(--vsc-border)",background:"var(--vsc-bg)",padding:"10px 14px",fontSize:14,color:"var(--vsc-text)",outline:"none",fontFamily:"Inter,sans-serif",transition:"border-color 0.15s",width:"100%"};

  return(
    <div style={{maxWidth:900,margin:"0 auto",padding:"24px 20px 80px",animation:"fadein .35s ease"}}>
      <h1 style={{fontSize:22,fontWeight:700,margin:"0 0 6px",display:"flex",alignItems:"center",gap:10,color:"var(--vsc-text)"}}><BarChart3 size={20} style={{color:"var(--vsc-blue)"}}/>Tableau de bord</h1>
      <p style={{fontSize:13,color:"#858585",marginBottom:24}}>Suivez votre progression sur le TP4 — Optimisation numérique.</p>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:24}}>
        <input placeholder="Nom" value={state.student.nom} onChange={e=>setState(s=>({...s,student:{...s.student,nom:e.target.value}}))} style={inp} onFocus={e=>e.target.style.borderColor="var(--vsc-blue)"} onBlur={e=>e.target.style.borderColor="var(--vsc-border)"}/>
        <input placeholder="Prénom" value={state.student.prenom} onChange={e=>setState(s=>({...s,student:{...s.student,prenom:e.target.value}}))} style={inp} onFocus={e=>e.target.style.borderColor="var(--vsc-blue)"} onBlur={e=>e.target.style.borderColor="var(--vsc-border)"}/>
        <input placeholder="Code Apogée" value={state.student.apogee} onChange={e=>setState(s=>({...s,student:{...s.student,apogee:e.target.value}}))} style={{...inp,gridColumn:"1/-1"}} onFocus={e=>e.target.style.borderColor="var(--vsc-blue)"} onBlur={e=>e.target.style.borderColor="var(--vsc-border)"}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:12,marginBottom:24}}>
        <StatCard icon={<Target size={16}/>} label="Progression" value={`${prog.pct}%`} color="var(--vsc-blue)"/>
        <StatCard icon={<CheckCircle2 size={16}/>} label="Questions" value={`${prog.doneQ}/${prog.totalQ}`} color="var(--vsc-teal)"/>
        <StatCard icon={<Trophy size={16}/>} label="Score quiz" value={`${prog.correctQuiz}/${prog.totalQuiz}`} color="#f59e0b"/>
        <StatCard icon={<Flame size={16}/>} label="Temps passé" value={formatTime(state.elapsedSec)} color="var(--vsc-red)"/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:24}}>
        {[{title:"Progression par exercice",chart:<RadarChart data={radarData}><PolarGrid stroke="var(--vsc-border)"/><PolarAngleAxis dataKey="name" tick={{fontSize:12,fill:"#858585",fontFamily:"JetBrains Mono,monospace"}}/><Radar dataKey="progression" stroke="var(--vsc-blue)" fill="var(--vsc-blue)" fillOpacity={0.2}/></RadarChart>},
          {title:"Score quiz par exercice",chart:<BarChart data={barData}><CartesianGrid strokeDasharray="3 3" opacity={0.12} stroke="var(--vsc-border)"/><XAxis dataKey="name" tick={{fontSize:12,fill:"#858585",fontFamily:"JetBrains Mono,monospace"}}/><YAxis tick={{fontSize:12,fill:"#858585"}} allowDecimals={false}/><Tooltip contentStyle={{background:"var(--vsc-header)",border:"1px solid var(--vsc-border)",borderRadius:6,color:"var(--vsc-text)",fontSize:12}}/><Bar dataKey="score" fill="#f59e0b" radius={[5,5,0,0]}/></BarChart>}
        ].map(({title,chart})=>(
          <div key={title} style={{borderRadius:10,border:"1px solid var(--vsc-border)",padding:16,background:"var(--vsc-sidebar)"}}>
            <h3 style={{margin:"0 0 12px",fontSize:13,fontWeight:600,color:"var(--vsc-text2)",fontFamily:"JetBrains Mono,monospace"}}>{title}</h3>
            <ResponsiveContainer width="100%" height={220}>{chart}</ResponsiveContainer>
          </div>
        ))}
      </div>

      <div style={{borderRadius:12,padding:"20px 24px",background:allDone?"linear-gradient(135deg,rgba(0,122,204,0.1),rgba(78,201,176,0.06))":"var(--vsc-sidebar)",border:`1px solid ${allDone?"rgba(0,122,204,0.4)":"var(--vsc-border)"}`,display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}>
        <div>
          <h3 style={{margin:"0 0 6px",fontSize:15,fontWeight:600,color:"var(--vsc-text)",display:"flex",alignItems:"center",gap:8}}>
            {allDone?<Unlock size={16} style={{color:"var(--vsc-teal)"}}/>:<Lock size={16} style={{color:"#858585"}}/>}
            Certificat & rapport PDF
          </h3>
          <p style={{margin:0,fontSize:13,color:"#858585"}}>{allDone?"Tout est terminé — félicitations !":"Terminez les 4 questions et le quiz de chaque exercice pour débloquer."}</p>
        </div>
        <div style={{display:"flex",gap:10}}>
          <VscBtn disabled={!allDone} onClick={onReport} variant="secondary"><FileText size={14}/>Rapport</VscBtn>
          <VscBtn disabled={!allDone} onClick={onCertificate}><Award size={14}/>Certificat</VscBtn>
        </div>
      </div>
    </div>
  );
}

function StatCard({icon,label,value,color}){
  return(
    <div style={{borderRadius:10,border:"1px solid var(--vsc-border)",background:"var(--vsc-sidebar)",padding:"14px 16px",boxShadow:"0 2px 8px rgba(0,0,0,0.25)"}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,color}}>{icon}<span style={{fontSize:11,textTransform:"uppercase",letterSpacing:"0.06em",color:"#858585",fontFamily:"JetBrains Mono,monospace"}}>{label}</span></div>
      <div style={{fontSize:22,fontWeight:700,color:"var(--vsc-text)",fontFamily:"JetBrains Mono,monospace"}}>{value}</div>
    </div>
  );
}

function formatTime(sec){ const m=Math.floor(sec/60),s=sec%60; return `${m}m ${s.toString().padStart(2,"0")}s`; }

/* ---------------------------------------------------------------------------
   VS CODE BUTTON
   --------------------------------------------------------------------------- */

function VscBtn({children,onClick,disabled,variant="primary"}){
  const [hov,setHov]=useState(false);
  const base={display:"flex",alignItems:"center",gap:8,padding:"9px 18px",borderRadius:7,fontSize:13,fontWeight:600,cursor:disabled?"not-allowed":"pointer",border:"none",transition:"all 0.15s",fontFamily:"Inter,sans-serif",opacity:disabled?0.4:1,transform:hov&&!disabled?"translateY(-1px)":"none",boxShadow:hov&&!disabled?"0 4px 14px rgba(0,0,0,0.4)":"none"};
  const styles={primary:{background:hov&&!disabled?"#0e639c":"var(--vsc-blue)",color:"#fff"},secondary:{background:hov?"var(--vsc-header)":"var(--vsc-bg)",color:"var(--vsc-text)",border:"1px solid var(--vsc-border)"}};
  return(<button onClick={!disabled?onClick:undefined} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{...base,...styles[variant]}}>{children}</button>);
}

/* ---------------------------------------------------------------------------
   11. CERTIFICATE
   --------------------------------------------------------------------------- */

function CertificatePage({state,onBack}){
  const prog=computeProgress(state);
  const certId=useMemo(()=>"TP4-"+Math.random().toString(36).slice(2,10).toUpperCase(),[]);
  const today = new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});

  return(
    <div style={{padding:"70px 20px 80px"}}>
      {/* Contrôles no-print */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,maxWidth:820,margin:"0 auto 20px"}} className="no-print">
        <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:"#858585",cursor:"pointer",fontSize:13,padding:0}}>
          <ChevronLeft size={15}/>Retour au tableau de bord
        </button>
        <VscBtn onClick={()=>window.print()}><Download size={14}/>Imprimer / Exporter PDF</VscBtn>
      </div>

      {/* ───── CERTIFICAT ───── */}
      <div style={{
        maxWidth:820, margin:"0 auto",
        background:"#fff", color:"#1a1a2e",
        borderRadius:4,
        boxShadow:"0 24px 80px rgba(0,0,0,0.6)",
        fontFamily:"Georgia,'Times New Roman',serif",
        position:"relative", overflow:"hidden",
        /* Bordure extérieure dorée */
        border:"3px solid #B8860B",
      }}>

        {/* ── Filigrane central ── */}
        <div style={{
          position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
          pointerEvents:"none", zIndex:0, opacity:0.04,
        }}>
          <GraduationCap size={320} style={{color:"#1a3a6b"}}/>
        </div>

        {/* ── Bordure intérieure double ── */}
        <div style={{
          position:"absolute", inset:14,
          border:"1.5px solid #B8860B", borderRadius:2,
          pointerEvents:"none", zIndex:1,
        }}/>
        <div style={{
          position:"absolute", inset:18,
          border:"0.5px solid rgba(184,134,11,0.4)", borderRadius:2,
          pointerEvents:"none", zIndex:1,
        }}/>

        {/* ── Coins décoratifs ── */}
        {[[0,0],[0,1],[1,0],[1,1]].map(([r,c],i)=>(
          <div key={i} style={{
            position:"absolute",
            top: r===0 ? 10 : undefined, bottom: r===1 ? 10 : undefined,
            left: c===0 ? 10 : undefined, right: c===1 ? 10 : undefined,
            width:28, height:28, pointerEvents:"none", zIndex:2,
            borderTop: r===0 ? "2px solid #B8860B" : "none",
            borderBottom: r===1 ? "2px solid #B8860B" : "none",
            borderLeft: c===0 ? "2px solid #B8860B" : "none",
            borderRight: c===1 ? "2px solid #B8860B" : "none",
          }}/>
        ))}

        {/* ── Contenu ── */}
        <div style={{position:"relative",zIndex:3,padding:"52px 60px 44px"}}>

          {/* En-tête institutionnel */}
          <div style={{textAlign:"center",marginBottom:28,borderBottom:"1.5px solid #e8e0cc",paddingBottom:24}}>
            {/* Emblème */}
            <div style={{
              display:"inline-flex", alignItems:"center", justifyContent:"center",
              width:72, height:72, borderRadius:"50%",
              border:"2px solid #B8860B",
              background:"linear-gradient(135deg,#1a3a6b,#0f2447)",
              marginBottom:14, boxShadow:"0 4px 16px rgba(26,58,107,0.3)",
            }}>
              <GraduationCap size={32} style={{color:"#DAA520"}}/>
            </div>

            <p style={{margin:"0 0 2px",fontSize:11,letterSpacing:"0.22em",textTransform:"uppercase",color:"#6b5c2e",fontFamily:"'Inter',sans-serif",fontWeight:600}}>
              Université Hassan II de Casablanca
            </p>
            <p style={{margin:"0 0 2px",fontSize:13,fontWeight:700,color:"#1a3a6b",letterSpacing:"0.06em",fontFamily:"'Inter',sans-serif"}}>
              Faculté des Sciences Ben M'Sik
            </p>
            <p style={{margin:0,fontSize:11,color:"#7a6a40",fontFamily:"'Inter',sans-serif",letterSpacing:"0.08em"}}>
              Département Mathématiques &amp; Informatique
            </p>
          </div>

          {/* Titre du certificat */}
          <div style={{textAlign:"center",marginBottom:28}}>
            <p style={{margin:"0 0 6px",fontSize:11,textTransform:"uppercase",letterSpacing:"0.25em",color:"#B8860B",fontFamily:"'Inter',sans-serif",fontWeight:600}}>
              ✦ Certificat de Réussite ✦
            </p>
            <h1 style={{margin:"0 0 8px",fontSize:32,fontWeight:400,color:"#1a1a2e",letterSpacing:"0.01em",lineHeight:1.2}}>
              Attestation de Complétion
            </h1>
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,margin:"10px 0 0"}}>
              <div style={{height:1,flex:1,background:"linear-gradient(90deg,transparent,#B8860B)"}}/>
              <span style={{fontSize:11,color:"#B8860B",fontFamily:"'Inter',sans-serif",letterSpacing:"0.1em",fontWeight:600}}>TP4 — OPTIMISATION NUMÉRIQUE</span>
              <div style={{height:1,flex:1,background:"linear-gradient(90deg,#B8860B,transparent)"}}/>
            </div>
          </div>

          {/* Corps */}
          <div style={{textAlign:"center",marginBottom:32}}>
            <p style={{fontSize:14,color:"#444",lineHeight:1.9,marginBottom:20,fontStyle:"italic"}}>
              Le jury du Département Mathématiques &amp; Informatique certifie que l'étudiant(e)
            </p>

            {/* Nom étudiant */}
            <div style={{
              display:"inline-block", padding:"14px 40px",
              border:"1px solid #B8860B",
              borderRadius:2,
              background:"linear-gradient(135deg,rgba(184,134,11,0.04),rgba(184,134,11,0.01))",
              marginBottom:18,
            }}>
              <p style={{margin:0,fontSize:28,fontWeight:700,color:"#1a3a6b",letterSpacing:"0.04em",fontFamily:"Georgia,serif"}}>
                {state.student.prenom||"Prénom"} {(state.student.nom||"Nom").toUpperCase()}
              </p>
              <p style={{margin:"5px 0 0",fontSize:12,color:"#888",fontFamily:"'Inter',sans-serif",letterSpacing:"0.12em"}}>
                Code Apogée : <strong style={{color:"#1a3a6b"}}>{state.student.apogee||"—"}</strong>
              </p>
            </div>

            <p style={{fontSize:14,color:"#444",lineHeight:1.9,maxWidth:600,margin:"0 auto 10px",fontStyle:"italic"}}>
              a complété avec succès le travail pratique
            </p>
            <p style={{fontSize:16,fontWeight:700,color:"#1a3a6b",margin:"0 0 6px",fontFamily:"'Inter',sans-serif"}}>
              TP4 : Méthodes de Newton, Rosenbrock, BFGS &amp; DFP
            </p>
            <p style={{fontSize:13,color:"#666",margin:"0 0 20px",fontFamily:"'Inter',sans-serif"}}>
              Méthodes numériques d'optimisation — Master Big Data- AI
            </p>
          </div>

          {/* Signatures */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,marginBottom:28}}>
            {[
              {title:"Responsable du module",sig:"Prof. Tayebi mohammed"},
            ].map(({title,sig},i)=>(
              <div key={i} style={{textAlign:"center"}}>
                {/* Ligne de signature */}
                <div style={{
                  height:44, marginBottom:6,
                  borderBottom:"1px solid #b0a070",
                  display:"flex", alignItems:"flex-end", justifyContent:"center", paddingBottom:4,
                }}>
                  {i===0&&<span style={{fontStyle:"italic",fontSize:15,color:"#1a3a6b",fontFamily:"Georgia,serif"}}>{sig}</span>}
                </div>
                <p style={{margin:0,fontSize:10,color:"#888",fontFamily:"'Inter',sans-serif",textTransform:"uppercase",letterSpacing:"0.1em"}}>{title}</p>
              </div>
            ))}
          </div>

          {/* Pied de page */}
          <div style={{
            display:"flex", alignItems:"center", justifyContent:"space-between",
            borderTop:"1px solid #e8e0cc", paddingTop:14,
          }}>
            <div style={{fontSize:11,color:"#888",fontFamily:"'Inter',sans-serif"}}>
              <span style={{display:"block",color:"#B8860B",fontWeight:600,letterSpacing:"0.08em"}}>FSBM — Université Hassan II</span>
              <span>Casablanca, Maroc</span>
            </div>
            <div style={{textAlign:"center",fontSize:11,color:"#aaa",fontFamily:"'Inter',sans-serif"}}>
              <div style={{color:"#B8860B",fontWeight:600}}>Plateforme Pédagogique Officielle</div>
              <div>TP4 — Optimisation Numérique</div>
            </div>
            <div style={{textAlign:"right",fontSize:11,color:"#888",fontFamily:"'Inter',sans-serif"}}>
              <div>Délivré le <strong style={{color:"#1a3a6b"}}>{today}</strong></div>
              <div style={{marginTop:2,color:"#aaa",fontFamily:"'Courier New',monospace",letterSpacing:"0.06em"}}>N° {certId}</div>
            </div>
          </div>

        </div>{/* fin padding */}
      </div>{/* fin certificat */}

      {/* Print styles injectés */}
      <style>{`
        @media print {
          body { background: #fff !important; }
          .no-print { display: none !important; }
          div[style*="position: fixed"] { display: none !important; }
        }
      `}</style>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   12. REPORT
   --------------------------------------------------------------------------- */

function ReportPage({state,onBack}){
  const prog=computeProgress(state);
  return(
    <div style={{maxWidth:720,margin:"0 auto",padding:"24px 20px 80px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}} className="no-print">
        <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:"#858585",cursor:"pointer",fontSize:13}}><ChevronLeft size={15}/>Retour</button>
        <VscBtn onClick={()=>window.print()} variant="secondary"><Download size={14}/>Imprimer / PDF</VscBtn>
      </div>
      <div style={{background:"#fff",color:"#1e293b",borderRadius:16,boxShadow:"0 20px 60px rgba(0,0,0,0.5)",padding:48,fontFamily:"Georgia,serif",lineHeight:1.8}}>
        <div style={{textAlign:"center",borderBottom:"2px solid #e2e8f0",paddingBottom:24,marginBottom:24}}>
          <p style={{fontSize:11,textTransform:"uppercase",letterSpacing:"0.16em",color:"#94a3b8",margin:"0 0 8px"}}>Université Hassan II de Casablanca — FSBM</p>
          <h1 style={{fontSize:22,fontWeight:700,margin:"0 0 8px",color:"#1e293b"}}>Rapport de TP4 — Optimisation numérique</h1>
          <p style={{fontSize:13,color:"#64748b",margin:0}}>{state.student.prenom} {state.student.nom} — Apogée {state.student.apogee} — {new Date().toLocaleDateString("fr-FR")}</p>
        </div>
        <h2 style={{fontSize:16,fontWeight:700,marginBottom:8}}>Synthèse</h2>
        <p style={{marginBottom:24,fontSize:14,color:"#475569"}}>Progression globale : {prog.pct}%. Score quiz : {prog.correctQuiz}/{prog.totalQuiz}. Temps passé : {formatTime(state.elapsedSec)}.</p>
        {EXERCISES.map(exo=>{
          const ans=state.answers[exo.id]||{};
          return(
            <div key={exo.id} style={{marginBottom:32}}>
              <h2 style={{fontSize:15,fontWeight:700,borderBottom:"1px solid #e2e8f0",paddingBottom:6,marginBottom:14,color:"#1e293b"}}>Exercice {exo.num} — {exo.title}</h2>
              <p style={{fontFamily:"Consolas,monospace",fontSize:13,marginBottom:14,color:"#475569"}}>{exo.fStr}</p>
              {["q1","q2","q3","q4"].map((k,i)=>(
                <div key={k} style={{marginBottom:14}}>
                  <p style={{fontSize:13,fontWeight:600,marginBottom:4}}>Question {i+1}</p>
                  {ans[k]?.text
                    ? <div
                        className="report-rich-text"
                        dangerouslySetInnerHTML={{__html: ans[k].text}}
                        style={{
                          fontSize:13, color:"#475569", lineHeight:1.8,
                          fontFamily:"Georgia,serif",
                        }}
                      />
                    : <em style={{color:"#94a3b8",fontSize:13}}>Non renseigné</em>
                  }
                  {ans[k]?.code?.trim()&&(<pre style={{background:"#f8fafc",borderRadius:8,padding:12,fontSize:12,marginTop:6,overflow:"auto",fontFamily:"Consolas,monospace",color:"#1e293b"}}>{ans[k].code}</pre>)}
                </div>
              ))}
              {(ans.blocks||[]).length > 0 && (
                <div style={{marginTop:18}}>
                  <p style={{fontSize:13,fontWeight:700,marginBottom:10,color:"#1e293b"}}>Espaces de travail additionnels</p>
                  {ans.blocks.map((b,bi)=>(
                    <div key={b.id} style={{marginBottom:14}}>
                      <p style={{fontSize:12,fontWeight:600,marginBottom:4,color:"#475569"}}>
                        Bloc {bi+1} — {b.type==="text"?"Espace Texte":"Espace Code Python"}
                      </p>
                      {b.type==="text"?(
                        b.text?.trim()
                          ? <div
                              className="report-rich-text"
                              dangerouslySetInnerHTML={{__html: b.text}}
                              style={{fontSize:13,color:"#475569",lineHeight:1.8,fontFamily:"Georgia,serif"}}
                            />
                          : <em style={{color:"#94a3b8",fontSize:13}}>Non renseigné</em>
                      ):(
                        b.code?.trim()
                          ? <pre style={{background:"#f8fafc",borderRadius:8,padding:12,fontSize:12,overflow:"auto",fontFamily:"Consolas,monospace",color:"#1e293b"}}>{b.code}</pre>
                          : <em style={{color:"#94a3b8",fontSize:13}}>Non renseigné</em>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <p style={{fontSize:13,fontWeight:600,marginTop:8}}>Quiz : {QUIZZES[exo.id].reduce((a,q,qi)=>a+(((state.quiz[exo.id]||{})[qi]===q.correct)?1:0),0)}/{QUIZZES[exo.id].length}</p>
            </div>
          );
        })}
        <div style={{textAlign:"center",fontSize:12,color:"#94a3b8",borderTop:"1px solid #e2e8f0",paddingTop:16,marginTop:24}}>Rapport généré automatiquement — Plateforme pédagogique TP4 Optimisation</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   13. MAIN APP
   --------------------------------------------------------------------------- */

const defaultState={page:"home",currentExo:null,student:{nom:"",prenom:"",apogee:""},answers:{},quiz:{},dark:false,elapsedSec:0};


/* ===========================================================================
   NAVIGATION STYLES
   =========================================================================== */
const NAV_EXTRA_STYLES = `
  @keyframes slideInLeft {
    from { transform: translateX(-100%); opacity: 0; }
    to   { transform: translateX(0);     opacity: 1; }
  }
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .sidebar-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.65);
    z-index: 40;
    backdrop-filter: blur(2px);
    animation: fadein .2s ease;
  }
  .sidebar-panel {
    position: fixed; top: 0; left: 0; bottom: 0;
    width: 300px;
    background: var(--vsc-sidebar);
    border-right: 1px solid var(--vsc-border);
    z-index: 50;
    display: flex;
    flex-direction: column;
    box-shadow: 8px 0 40px rgba(0,0,0,0.6);
    animation: slideInLeft .28s cubic-bezier(.16,1,.3,1);
  }
  .sidebar-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 18px;
    cursor: pointer;
    border: none; background: transparent;
    color: #858585;
    font-size: 13px; font-family: Inter, sans-serif;
    text-align: left; width: 100%;
    border-left: 3px solid transparent;
    transition: all 0.15s;
  }
  .sidebar-item:hover { background: rgba(255,255,255,0.04); color: var(--vsc-text); }
  .sidebar-item.active {
    background: rgba(0,122,204,0.1);
    color: var(--vsc-blue);
    border-left-color: var(--vsc-blue);
  }
  .section-chip {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 4px 10px; border-radius: 20px;
    border: 1px solid var(--vsc-border);
    background: transparent; color: #555;
    font-size: 11px; font-family: JetBrains Mono, monospace;
    cursor: pointer; transition: all .15s;
  }
  .section-chip:hover { background: rgba(255,255,255,0.05); color: var(--vsc-text); }
  .section-chip.active {
    border-color: var(--vsc-blue);
    background: rgba(0,122,204,0.15);
    color: var(--vsc-blue);
    font-weight: 700;
  }
  .section-chip.done {
    border-color: rgba(78,201,176,0.4);
    background: rgba(78,201,176,0.06);
    color: var(--vsc-teal);
  }
  .nav-btn-primary {
    display: flex; align-items: center; gap: 8px;
    padding: 11px 22px; border-radius: 8px; border: none;
    background: var(--vsc-blue); color: #fff;
    font-size: 13px; font-weight: 700; cursor: pointer;
    transition: all .15s;
    box-shadow: 0 4px 16px rgba(0,122,204,0.3);
  }
  .nav-btn-primary:hover { background: #0e639c; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,122,204,0.4); }
  .nav-btn-secondary {
    display: flex; align-items: center; gap: 8px;
    padding: 11px 22px; border-radius: 8px;
    border: 1px solid var(--vsc-border);
    background: var(--vsc-bg); color: var(--vsc-text);
    font-size: 13px; font-weight: 600; cursor: pointer;
    transition: all .15s;
  }
  .nav-btn-secondary:hover { background: var(--vsc-header); transform: translateY(-1px); }
  .nav-btn-secondary:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }
  @media (max-width: 640px) {
    .sidebar-panel { width: 100vw; }
    .nav-btn-label { display: none; }
    .nav-btn-primary, .nav-btn-secondary { padding: 10px 14px; }
  }
  @media (max-width: 768px) {
    .sidebar-panel { width: 280px; }
  }
  @media (max-width: 900px) {
    .grid-3col { grid-template-columns: 1fr 1fr !important; }
  }
  @media (max-width: 560px) {
    .grid-3col { grid-template-columns: 1fr !important; }
    .grid-2col { grid-template-columns: 1fr !important; }
  }
`;


/* ===========================================================================
   ProgressBar Component
   =========================================================================== */
function ProgressBar({ current, total, label, color = "var(--vsc-blue)", showLabel = true }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {showLabel && (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#858585", fontFamily: "JetBrains Mono, monospace" }}>
          <span>{label}</span>
          <span style={{ color }}>{current}/{total}</span>
        </div>
      )}
      <div style={{ height: 5, borderRadius: 3, background: "var(--vsc-border)", overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 3, background: color, width: `${pct}%`, transition: "width 0.5s cubic-bezier(.16,1,.3,1)" }} />
      </div>
    </div>
  );
}

/* ===========================================================================
   Sidebar Component — contient TOUTE la navigation (ancienne Nav intégrée)
   =========================================================================== */
function Sidebar({ open, onClose, currentExoId, onGoTo, state, setState, goto }) {
  if (!open) return null;

  const getExoPct = (exo) => {
    const ans = state.answers[exo.id] || {};
    const done = ["q1","q2","q3","q4"].filter(k => ans[k] && (ans[k].text?.trim() || ans[k].code?.trim())).length;
    const quizDone = Object.keys(state.quiz[exo.id] || {}).length;
    return Math.round(((done + quizDone) / (4 + QUIZZES[exo.id].length)) * 100);
  };

  const globalPct = computeProgress(state).pct;

  const navPages = [
    { page: "home",      icon: <Home size={14} />,      label: "Accueil",      sub: "Page d'accueil du TP" },
    { page: "learning",  icon: <BookOpen size={14} />,  label: "Cours & TP",   sub: "Exercices & apprentissage" },
    { page: "dashboard", icon: <BarChart3 size={14} />, label: "Dashboard",    sub: "Progression & statistiques" },
  ];

  return (
    <>
      <div className="sidebar-overlay" onClick={onClose} />
      <aside className="sidebar-panel">
        {/* Header */}
        <div style={{ padding: "18px 18px 14px", borderBottom: "1px solid var(--vsc-border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <button onClick={() => { goto("home"); onClose(); }}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, textAlign: "left" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--vsc-blue)", display: "flex", alignItems: "center", gap: 6 }}>
              <Zap size={14} /> TP4 Optimisation
            </div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 2, fontFamily: "JetBrains Mono,monospace" }}>Parcours pédagogique interactif</div>
          </button>
          <button onClick={onClose} style={{ background: "none", border: "1px solid var(--vsc-border)", borderRadius: 6, color: "#858585", cursor: "pointer", padding: 6, display: "flex", alignItems: "center", transition: "all .15s" }}>
            <X size={15} />
          </button>
        </div>

        {/* Global progress */}
        <div style={{ padding: "12px 18px", borderBottom: "1px solid var(--vsc-border)", background: "rgba(0,122,204,0.04)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: "#858585", fontFamily: "JetBrains Mono,monospace" }}>Progression globale</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--vsc-blue)", fontFamily: "JetBrains Mono,monospace" }}>{globalPct}%</span>
          </div>
          <div style={{ height: 5, borderRadius: 3, background: "var(--vsc-border)", overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 3, background: `linear-gradient(90deg, var(--vsc-blue), var(--vsc-teal))`, width: `${globalPct}%`, transition: "width 0.5s" }} />
          </div>
        </div>

        {/* Navigation items */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>

          {/* Pages principales */}
          <div style={{ padding: "8px 18px 4px", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#444", fontFamily: "JetBrains Mono,monospace" }}>
            Navigation
          </div>
          {navPages.map(({ page, icon, label, sub }) => {
            const isActive = state.page === page;
            return (
              <button key={page}
                className={`sidebar-item${isActive ? " active" : ""}`}
                onClick={() => { goto(page); onClose(); }}>
                <span style={{ color: isActive ? "var(--vsc-blue)" : "#858585", flexShrink: 0 }}>{icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{label}</div>
                  <div style={{ fontSize: 11, color: "#555", marginTop: 1 }}>{sub}</div>
                </div>
                {isActive && <ChevronRight size={13} style={{ color: "var(--vsc-blue)", flexShrink: 0 }} />}
              </button>
            );
          })}

          {/* Séparateur + Exercices */}
          <div style={{ padding: "8px 18px 4px", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#444", fontFamily: "JetBrains Mono,monospace", borderTop: "1px solid var(--vsc-border)", marginTop: 4 }}>
            Exercices
          </div>

          {EXERCISES.map(exo => {
            const pct = getExoPct(exo);
            const isActive = currentExoId === exo.id;
            return (
              <button key={exo.id}
                className={`sidebar-item${isActive ? " active" : ""}`}
                style={{ borderLeftColor: isActive ? exo.color : "transparent", color: isActive ? exo.color : undefined }}
                onClick={() => { onGoTo("exo", exo.id); onClose(); }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>📝</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    Exercice {exo.num}
                  </div>
                  <div style={{ fontSize: 11, color: "#555", marginTop: 1, fontFamily: "JetBrains Mono,monospace", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {exo.short}
                  </div>
                </div>
                {/* Mini circular progress */}
                <div style={{ flexShrink: 0, width: 30, height: 30, position: "relative" }}>
                  <svg width={30} height={30} style={{ transform: "rotate(-90deg)" }}>
                    <circle cx={15} cy={15} r={10} fill="none" stroke="var(--vsc-border)" strokeWidth={4} />
                    <circle cx={15} cy={15} r={10} fill="none"
                      stroke={pct === 100 ? "var(--vsc-teal)" : exo.color}
                      strokeWidth={4} strokeDasharray={62.8}
                      strokeDashoffset={62.8 * (1 - pct / 100)}
                      strokeLinecap="round" style={{ transition: "stroke-dashoffset .5s" }} />
                  </svg>
                  <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontFamily: "JetBrains Mono,monospace", color: pct === 100 ? "var(--vsc-teal)" : "#666" }}>
                    {pct}%
                  </span>
                </div>
              </button>
            );
          })}

          <div style={{ margin: "8px 0 0", borderTop: "1px solid var(--vsc-border)" }} />

          <button className="sidebar-item"
            onClick={() => { onGoTo("dashboard"); onClose(); }}>
            <span style={{ fontSize: 15, flexShrink: 0 }}>✅</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>Conclusion & Rapport</div>
              <div style={{ fontSize: 11, color: "#555", marginTop: 1 }}>Certificat & Dashboard</div>
            </div>
          </button>
        </nav>

        {/* Footer : dark mode toggle + info */}
        <div style={{ padding: "10px 18px", borderTop: "1px solid var(--vsc-border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <span style={{ fontSize: 10, color: "#444", fontFamily: "JetBrains Mono,monospace" }}>
            FSBM — Université Hassan II
          </span>
          <button
            onClick={() => setState(s => ({ ...s, dark: !s.dark }))}
            title={state.dark ? "Mode clair" : "Mode sombre"}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 6, background: "var(--vsc-bg)", border: "1px solid var(--vsc-border)", color: "#858585", cursor: "pointer", fontSize: 11, transition: "all .15s" }}>
            {state.dark ? <Sun size={13} /> : <Moon size={13} />}
            <span style={{ fontFamily: "JetBrains Mono,monospace" }}>{state.dark ? "Clair" : "Sombre"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}


/* ===========================================================================
   ExerciseSectionContent — renders a single section within an exercise
   =========================================================================== */
function ExerciseSectionContent({ sectionId, exo, state, setState }) {
  const [methodTab, setMethodTab] = useState(exo.id === "ex7" ? "compare" : "newton");
  const [index, setIndex]       = useState(0);
  const [playing, setPlaying]   = useState(false);
  const [speed, setSpeed]       = useState(1);

  const trajectories = useMemo(() => {
    const ns = runNewton(exo.f, exo.x0);
    if (exo.id === "ex7") return [
      { label: "Newton", steps: ns },
      { label: "BFGS",   steps: runQuasiNewton(exo.f, exo.x0, "BFGS") },
      { label: "DFP",    steps: runQuasiNewton(exo.f, exo.x0, "DFP") },
    ];
    return [{ label: "Newton", steps: ns }];
  }, [exo]);

  const cpuTimes  = useMemo(() => { const o = {}; trajectories.forEach(t => { o[t.label] = (t.steps.length * 0.02).toFixed(2); }); return o; }, [trajectories]);
  const activeTraj = trajectories.find(t => t.label.toLowerCase().includes(methodTab)) || trajectories[0];

  useEffect(() => { setIndex(0); setPlaying(false); }, [exo.id]);

  const answers     = state.answers[exo.id] || { q1:{text:"",code:""}, q2:{text:"",code:""}, q3:{text:"",code:""}, q4:{text:"",code:""}, blocks:[] };
  const updateAnswer= (key, val) => setState(s => ({ ...s, answers: { ...s.answers, [exo.id]: { ...answers, [key]: val } } }));
  const setQuizAnswers = next => setState(s => ({ ...s, quiz: next }));
  const setBlocks = (updater) => setState(s => {
    const cur = s.answers[exo.id] || answers;
    const nextBlocks = typeof updater === "function" ? updater(cur.blocks || []) : updater;
    return { ...s, answers: { ...s.answers, [exo.id]: { ...cur, blocks: nextBlocks } } };
  });

  const questionMeta = [
    { label: "Calcul du gradient & points critiques",   difficulty: "Facile",   time: "10 min" },
    { label: "Algorithme de Newton (ou quasi-Newton)",  difficulty: "Moyen",    time: "20 min" },
    { label: "Analyse de la Hessienne / convergence",   difficulty: "Moyen",    time: "15 min" },
    { label: "Visualisation & interprétation",          difficulty: "Difficile", time: "15 min" },
  ];
  const diffColor = { Facile: "#4EC9B0", Moyen: "#DCDCAA", Difficile: "#CE9178" };
  const quizDone  = QUIZZES[exo.id].every((_,qi) => (state.quiz[exo.id]||{})[qi] !== undefined);
  const quizScore = QUIZZES[exo.id].reduce((acc,q,qi) => { const g=(state.quiz[exo.id]||{})[qi]; return acc+(g===q.correct?1:0); }, 0);

  // ── COURSE ──────────────────────────────────────────────────────────────────
  if (sectionId === "course") return (
    <VsSection icon={<BookOpen size={15}/>} title={exo.course.title} accentColor="var(--vsc-blue)">
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {exo.course.points.map((p,i) => (
          <div key={i} style={{ display:"flex", gap:10, fontSize:14, color:"var(--vsc-text)", lineHeight:1.7, padding:"10px 14px", borderRadius:8, background:"rgba(255,255,255,0.025)", border:"1px solid var(--vsc-border)" }}>
            <Lightbulb size={14} style={{ flexShrink:0, marginTop:3, color:"#DCDCAA" }}/>
            <span><MathText>{p}</MathText></span>
          </div>
        ))}
      </div>
      <div style={{ marginTop:14, borderRadius:8, background:"rgba(244,71,71,0.06)", border:"1px solid rgba(244,71,71,0.22)", padding:"12px 16px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, color:"#F44747", fontWeight:600, fontSize:13, marginBottom:10 }}>
          <AlertTriangle size={13}/>Erreurs fréquentes
        </div>
        <ul style={{ margin:0, paddingLeft:18, color:"rgba(244,71,71,0.85)", fontSize:13, lineHeight:1.8 }}>
          {exo.course.pitfalls.map((p,i) => (<li key={i}><MathText>{p}</MathText></li>))}
        </ul>
      </div>
    </VsSection>
  );

  // ── ALGO ────────────────────────────────────────────────────────────────────
  if (sectionId === "algo") return (
    <VsSection icon={<Calculator size={15}/>} title="Algorithme détaillé" accentColor="var(--vsc-teal)">
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
        {exo.algoSteps.map((s,i) => (
          <div key={i} style={{ borderRadius:8, background:"rgba(255,255,255,0.025)", border:"1px solid var(--vsc-border)", padding:"10px 14px", fontSize:13, color:"var(--vsc-text)", lineHeight:1.65 }}>
            <span style={{ fontFamily:"JetBrains Mono,monospace", fontSize:11, color:"var(--vsc-blue)", marginRight:6 }}>{String(i+1).padStart(2,"0")}.</span>
            <MathText>{s}</MathText>
          </div>
        ))}
      </div>
      <div style={{ borderRadius:8, background:"#0d1117", border:"1px solid var(--vsc-border)", overflow:"hidden" }}>
        <div style={{ padding:"7px 16px", background:"var(--vsc-header)", borderBottom:"1px solid var(--vsc-border)", display:"flex", alignItems:"center", gap:8, fontSize:12 }}>
          <FileCode size={13} style={{ color:"var(--vsc-blue)" }}/><span style={{ color:"#858585" }}>pseudo-code</span>
        </div>
        <pre style={{ margin:0, padding:"16px 20px", fontFamily:"JetBrains Mono,monospace", fontSize:13.5, color:"#c9d1d9", lineHeight:1.7, overflowX:"auto" }}>{exo.pseudocode}</pre>
      </div>
    </VsSection>
  );

  // ── VISUAL ──────────────────────────────────────────────────────────────────
  if (sectionId === "visual") return (
    <VsSection icon={<TrendingUp size={15}/>} title="Visualisation & simulation interactive" accentColor="var(--vsc-purple)">
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        {(exo.id==="ex7"?["newton","bfgs","dfp","compare"]:["newton"]).map(m=>(
          <button key={m} onClick={()=>setMethodTab(m)}
            style={{ padding:"7px 16px", borderRadius:6, fontSize:13, fontWeight:600, cursor:"pointer", border:`1px solid ${methodTab===m?"var(--vsc-blue)":"var(--vsc-border)"}`, background:methodTab===m?"var(--vsc-blue)":"var(--vsc-header)", color:methodTab===m?"#fff":"var(--vsc-text)", transition:"all 0.15s", fontFamily:"JetBrains Mono,monospace" }}>
            {m==="compare"?"⚖ Comparer les 3":m.toUpperCase()}
          </button>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <ContourPlot exo={exo} trajectories={methodTab==="compare"?trajectories:[activeTraj]} activeStepIndex={methodTab==="compare"?null:index}/>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {methodTab!=="compare"?(
            <AlgoPlayer steps={activeTraj.steps} index={index} setIndex={setIndex} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed}/>
          ):(
            <div style={{ borderRadius:10, border:"1px solid var(--vsc-border)", padding:16, background:"var(--vsc-sidebar)" }}>
              <h4 style={{ margin:"0 0 12px", fontSize:13, fontWeight:600, color:"var(--vsc-text2)", fontFamily:"JetBrains Mono,monospace" }}>Comparaison des performances</h4>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {trajectories.map((t,i)=>(
                  <div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"var(--vsc-bg)", borderRadius:6, padding:"9px 12px", border:"1px solid var(--vsc-border)", fontSize:13 }}>
                    <span style={{ fontWeight:600, color:"var(--vsc-text)", fontFamily:"JetBrains Mono,monospace" }}>{t.label}</span>
                    <span style={{ fontFamily:"JetBrains Mono,monospace", fontSize:12, color:"#858585" }}>{t.steps.length} itérations · ~{cpuTimes[t.label]} ms</span>
                  </div>
                ))}
              </div>
              {exo.id==="ex7"&&(<p style={{ fontSize:12, color:"#858585", marginTop:12, lineHeight:1.65 }}>Sur cette fonction, aucune méthode ne converge vers un point critique réel.</p>)}
            </div>
          )}
          <ErrorChart exo={exo} traj={methodTab==="compare"?trajectories[0]:activeTraj}/>
        </div>
      </div>
    </VsSection>
  );

  // ── QUESTIONS q1–q4 ─────────────────────────────────────────────────────────
  if (["q1","q2","q3","q4"].includes(sectionId)) {
    const qi  = parseInt(sectionId[1]) - 1;
    const qm  = questionMeta[qi];
    const key = sectionId;
    return (
      <VsSection icon={<ListChecks size={15}/>} title={`Question ${qi+1} — ${qm.label}`} accentColor="var(--vsc-yellow)">
        <div style={{ borderRadius:8, background:"linear-gradient(90deg,rgba(0,122,204,0.07),rgba(0,0,0,0))", border:"1px solid rgba(0,122,204,0.18)", padding:"11px 16px", marginBottom:14 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:6 }}>
            <span style={{ padding:"3px 9px", borderRadius:4, background:"var(--vsc-blue)", color:"#fff", fontSize:11, fontWeight:700, fontFamily:"JetBrains Mono,monospace" }}>Q{qi+1}</span>
            <span style={{ padding:"3px 9px", borderRadius:4, background:"var(--vsc-header)", color:diffColor[qm.difficulty], fontSize:11, fontWeight:600, border:`1px solid ${diffColor[qm.difficulty]}44`, fontFamily:"JetBrains Mono,monospace" }}>{qm.difficulty}</span>
            <span style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#858585" }}><Clock size={11}/>{qm.time}</span>
          </div>
          <p style={{ margin:0, fontSize:14, color:"var(--vsc-text)", fontWeight:500 }}>{qm.label}</p>
        </div>
        <AnswerZone value={answers[key]} onChange={v=>updateAnswer(key,v)}/>
      </VsSection>
    );
  }

  // ── ESPACES DE TRAVAIL DYNAMIQUES ──────────────────────────────────────────
  if (sectionId === "blocks") return (
    <VsSection icon={<Sparkles size={15}/>} title="Espaces de travail libres" accentColor="var(--vsc-purple)">
      <WorkspaceBlocksSection blocks={answers.blocks} setBlocks={setBlocks}/>
    </VsSection>
  );

  // ── QUIZ ────────────────────────────────────────────────────────────────────
  if (sectionId === "quiz") return (
    <VsSection icon={<Trophy size={15}/>} title={`Quiz de validation${quizDone?` — score ${quizScore}/${QUIZZES[exo.id].length}`:""}`} accentColor="#f59e0b">
      <QuizBlock exoId={exo.id} answers={state.quiz} setAnswers={setQuizAnswers}/>
    </VsSection>
  );

  return null;
}


/* ===========================================================================
   QuestionNavigator — one section at a time inside an exercise
   =========================================================================== */
const EXO_SECTIONS = [
  { id: "course", label: "Rappel du cours",         icon: "📘", informational: true },
  { id: "algo",   label: "Algorithme",              icon: "🔢", informational: true },
  { id: "visual", label: "Visualisation",           icon: "📊", informational: true },
  { id: "q1",     label: "Question 1",              icon: "✏️" },
  { id: "q2",     label: "Question 2",              icon: "✏️" },
  { id: "q3",     label: "Question 3",              icon: "✏️" },
  { id: "q4",     label: "Question 4",              icon: "✏️" },
  { id: "blocks", label: "Espaces libres",          icon: "➕" },
  { id: "quiz",   label: "Quiz de validation",      icon: "🏆" },
];

function QuestionNavigator({ exo, state, setState, onExerciseComplete }) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const currentSection = EXO_SECTIONS[sectionIdx];
  const isFirst = sectionIdx === 0;
  const isLast  = sectionIdx === EXO_SECTIONS.length - 1;

  const isSectionDone = (sec) => {
    if (["q1","q2","q3","q4"].includes(sec.id)) {
      const a = (state.answers[exo.id] || {})[sec.id];
      return !!(a && (a.text?.trim() || a.code?.trim()));
    }
    if (sec.id === "quiz") return QUIZZES[exo.id].every((_,qi) => (state.quiz[exo.id]||{})[qi] !== undefined);
    if (sec.id === "blocks") return ((state.answers[exo.id]||{}).blocks||[]).length > 0;
    return false;
  };

  const doneSections = EXO_SECTIONS.filter(s => isSectionDone(s)).length;

  useEffect(() => { setSectionIdx(0); }, [exo.id]);

  const goNext = () => { if (!isLast) setSectionIdx(i => i + 1); else onExerciseComplete && onExerciseComplete(); };
  const goPrev = () => { if (!isFirst) setSectionIdx(i => i - 1); };

  return (
    <div style={{ animation: "fadeSlideUp .3s cubic-bezier(.16,1,.3,1)" }}>

      {/* Section header with exercise info */}
      <div style={{ borderRadius: 12, padding: "18px 22px", marginBottom: 18, background: `linear-gradient(135deg, ${exo.color}18, ${exo.color}08)`, border: `1px solid ${exo.color}44`, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em", color: exo.color, fontWeight: 600, marginBottom: 4, fontFamily: "JetBrains Mono,monospace" }}>Exercice {exo.num}</div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "var(--vsc-text)" }}>{exo.title}</h2>
          <div style={{ fontFamily: "JetBrains Mono,monospace", fontSize: 13, marginTop: 6, color: "var(--vsc-teal)", opacity: 0.85 }}>
            <Latex>{exo.fLatex}</Latex>
          </div>
        </div>
        {/* Double progress bars */}
        <div style={{ minWidth: 180, display: "flex", flexDirection: "column", gap: 8 }}>
          <ProgressBar current={sectionIdx + 1} total={EXO_SECTIONS.length} label={`Étape ${sectionIdx+1}/${EXO_SECTIONS.length}`} color={exo.color} />
          <ProgressBar current={doneSections} total={EXO_SECTIONS.length} label={`${doneSections} section(s) complétée(s)`} color="var(--vsc-teal)" />
        </div>
      </div>

      {/* Section chips navigation */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
        {EXO_SECTIONS.map((s, i) => {
          const done   = isSectionDone(s);
          const active = i === sectionIdx;
          return (
            <button key={s.id}
              className={`section-chip${active ? " active" : done ? " done" : ""}`}
              onClick={() => setSectionIdx(i)}
              title={s.label}>
              <span>{done ? "✓" : s.icon}</span>
              <span style={{ maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {s.label.length > 10 ? s.label.slice(0, 10) + "…" : s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Section content — re-mounts on section change for clean animation */}
      <div key={`${exo.id}-${currentSection.id}`} style={{ animation: "fadeSlideUp .22s cubic-bezier(.16,1,.3,1)" }}>
        <ExerciseSectionContent
          sectionId={currentSection.id}
          exo={exo}
          state={state}
          setState={setState}
        />
      </div>

      {/* Bottom navigation bar — fixée en bas de l'écran */}
      <div className="no-print" style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 20,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 20px",
        background: "var(--vsc-header)",
        borderTop: "1px solid var(--vsc-border)",
        boxShadow: "0 -4px 24px rgba(0,0,0,0.5)",
        gap: 12,
      }}>
        <button onClick={goPrev} disabled={isFirst} className="nav-btn-secondary"
          style={{ opacity: isFirst ? 0.35 : 1, cursor: isFirst ? "not-allowed" : "pointer" }}>
          <ChevronLeft size={15} /> <span className="nav-btn-label">Précédent</span>
        </button>

        <div style={{ textAlign: "center", flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--vsc-text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {currentSection.icon} {currentSection.label}
          </div>
          <div style={{ fontSize: 11, color: "#555", fontFamily: "JetBrains Mono,monospace", marginTop: 2 }}>
            Étape {sectionIdx + 1} / {EXO_SECTIONS.length}
          </div>
        </div>

        <button onClick={goNext} className="nav-btn-primary"
          style={{ background: isLast ? "var(--vsc-teal)" : "var(--vsc-blue)", boxShadow: isLast ? "0 4px 16px rgba(78,201,176,0.3)" : "0 4px 16px rgba(0,122,204,0.3)" }}>
          {isLast ? <><span className="nav-btn-label">Terminer l'exercice</span> <CheckCircle2 size={15} /></> : <><span className="nav-btn-label">Suivant</span> <ChevronRight size={15} /></>}
        </button>
      </div>
    </div>
  );
}

/* ===========================================================================
   ExerciseCard — card wrapper with colored top bar
   =========================================================================== */
function ExerciseCard({ children, color }) {
  return (
    <div style={{ borderRadius: 14, background: "var(--vsc-sidebar)", border: "1px solid var(--vsc-border)", boxShadow: "0 4px 24px rgba(0,0,0,0.35)", overflow: "hidden" }}>
      <div style={{ height: 3, background: `linear-gradient(90deg, ${color}, ${color}66)` }} />
      {children}
    </div>
  );
}

/* ===========================================================================
   IntroPage — replaces the old home page in the learning flow
   =========================================================================== */
function IntroPage({ onStart }) {
  return (
    <div style={{ width: "100%", padding: "16px 20px 80px", animation: "fadein .4s ease" }}>
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, padding: "5px 14px", borderRadius: 20, background: "rgba(0,122,204,0.1)", color: "var(--vsc-blue)", border: "1px solid rgba(0,122,204,0.25)", marginBottom: 20, fontFamily: "JetBrains Mono,monospace" }}>
          <GraduationCap size={13} /> Master — Optimisation numérique
        </span>
        <h1 style={{ fontSize: 34, fontWeight: 800, margin: "0 0 16px", color: "var(--vsc-text)", lineHeight: 1.2, letterSpacing: "-0.5px" }}>
          TP4 : Newton, Rosenbrock,<br /><span style={{ color: "var(--vsc-blue)" }}>BFGS & DFP</span>
        </h1>
        <p style={{ fontSize: 15, color: "#858585", lineHeight: 1.8, margin: "0 0 32px", maxWidth: 500, marginInline: "auto" }}>
          Une plateforme interactive pour comprendre, visualiser et résoudre les trois exercices du TP — du calcul du gradient jusqu'à la comparaison des méthodes de quasi-Newton.
        </p>
        <button onClick={onStart}
          style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "13px 30px", borderRadius: 10, background: "var(--vsc-blue)", color: "#fff", fontWeight: 700, fontSize: 15, border: "none", cursor: "pointer", transition: "all 0.2s", boxShadow: "0 4px 20px rgba(0,122,204,0.4)" }}
          onMouseEnter={e => { e.currentTarget.style.background = "#0e639c"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "var(--vsc-blue)"; e.currentTarget.style.transform = "none"; }}>
          Commencer le parcours <ChevronRight size={16} />
        </button>
      </div>

      {/* Rappels de cours */}
      <div style={{ borderRadius: 12, border: "1px solid var(--vsc-border)", background: "var(--vsc-sidebar)", padding: "24px 28px", marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--vsc-text2)", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8, fontFamily: "JetBrains Mono,monospace" }}>
          <BookOpen size={15} style={{ color: "var(--vsc-blue)" }} /> Rappel des concepts clés
        </h2>
        <div className="grid-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { title: "Gradient & points critiques", desc: "Condition nécessaire : $\\nabla f = 0$. La Hessienne détermine la nature du point.", color: "#6366f1" },
            { title: "Méthode de Newton", desc: "Convergence quadratique. Mise à jour : $x_{k+1} = x_k - H^{-1}\\nabla f$", color: "#6366f1" },
            { title: "Fonction de Rosenbrock", desc: "Banc d'essai classique : vallée étroite et courbée, minimum en $(1,1)$.", color: "#f59e0b" },
            { title: "BFGS & DFP", desc: "Quasi-Newton : approximation itérative de $H^{-1}$ sans calcul explicite.", color: "#ef4444" },
          ].map((item, i) => (
            <div key={i} style={{ borderRadius: 8, padding: "14px 16px", border: `1px solid ${item.color}22`, background: `${item.color}08` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: item.color, marginBottom: 6 }}>{item.title}</div>
              <div style={{ fontSize: 12, color: "#858585", lineHeight: 1.6 }}><MathText>{item.desc}</MathText></div>
            </div>
          ))}
        </div>
      </div>

      {/* Exercise overview cards */}
      <div className="grid-3col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {EXERCISES.map((exo, i) => (
          <div key={exo.id} style={{ borderRadius: 12, border: `1px solid ${exo.color}33`, background: "var(--vsc-sidebar)", padding: "18px 16px", animation: `slideup .4s ${i*0.1}s both ease` }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: exo.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 16, marginBottom: 12, fontFamily: "JetBrains Mono,monospace" }}>{exo.num}</div>
            <h3 style={{ margin: "0 0 6px", fontSize: 13, fontWeight: 700, color: "var(--vsc-text)" }}>{exo.title}</h3>
            <p style={{ margin: 0, fontSize: 11, color: "#858585", fontFamily: "JetBrains Mono,monospace" }}>{exo.short}</p>
          </div>
        ))}
      </div>
    </div>
  );
}


/* ===========================================================================
   LearningPage — the main step-by-step learning flow
   =========================================================================== */
function LearningPage({ state, setState, onGoToDashboard }) {
  // Steps: intro + 3 exercises + conclusion
  const STEPS = [
    { id: "intro", type: "intro" },
    ...EXERCISES.map((exo, i) => ({ id: exo.id, type: "exo", exo, exoIdx: i })),
    { id: "conclusion", type: "conclusion" },
  ];

  const [stepIdx, setStepIdx] = useState(0);
  const currentStep = STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast  = stepIdx === STEPS.length - 1;

  const goToStep = (idx) => setStepIdx(Math.max(0, Math.min(idx, STEPS.length - 1)));
  const goToExo  = (exoId) => { const idx = STEPS.findIndex(s => s.id === exoId); if (idx >= 0) setStepIdx(idx); };

  const prog = computeProgress(state);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* Main content — pleine largeur, padding-top pour le bouton menu flottant */}
      <div style={{ flex: 1, width: "100%", padding: "70px 16px 100px" }}>

        {/* INTRO */}
        {currentStep.type === "intro" && (
          <IntroPage onStart={() => goToStep(1)} />
        )}

        {/* EXERCISE */}
        {currentStep.type === "exo" && (
          <ExerciseCard color={currentStep.exo.color}>
            <div style={{ padding: "4px 20px 0" }}>
              {/* Prev / Next exercise nav */}
              <div className="no-print" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 2px 4px" }}>
                <button onClick={() => goToStep(stepIdx - 1)}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "#858585", cursor: "pointer", fontSize: 13, transition: "color .15s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--vsc-blue)"}
                  onMouseLeave={e => e.currentTarget.style.color = "#858585"}>
                  <ChevronLeft size={15} />
                  {stepIdx === 1 ? "Introduction" : `Exercice ${EXERCISES[currentStep.exoIdx - 1]?.num}`}
                </button>
                <span style={{ fontSize: 11, color: "#555", fontFamily: "JetBrains Mono,monospace" }}>
                  Exercice {currentStep.exoIdx + 1} / {EXERCISES.length}
                </span>
                <button onClick={() => goToStep(stepIdx + 1)}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "#858585", cursor: "pointer", fontSize: 13, transition: "color .15s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--vsc-blue)"}
                  onMouseLeave={e => e.currentTarget.style.color = "#858585"}>
                  {stepIdx === STEPS.length - 2 ? "Conclusion" : `Exercice ${EXERCISES[currentStep.exoIdx + 1]?.num}`}
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <QuestionNavigator
                exo={currentStep.exo}
                state={state}
                setState={setState}
                onExerciseComplete={() => goToStep(stepIdx + 1)}
              />
            </div>
          </ExerciseCard>
        )}

        {/* CONCLUSION */}
        {currentStep.type === "conclusion" && (
          <div style={{ animation: "fadein .4s ease" }}>
            <div style={{ textAlign: "center", maxWidth: 540, margin: "0 auto 40px" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🎓</div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--vsc-text)", margin: "0 0 12px" }}>
                Parcours terminé !
              </h1>
              <p style={{ fontSize: 15, color: "#858585", lineHeight: 1.8, marginBottom: 28 }}>
                Vous avez complété les trois exercices du TP4. Consultez votre tableau de bord pour voir votre progression, générer votre rapport ou obtenir votre certificat.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={() => goToStep(0)}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 8, border: "1px solid var(--vsc-border)", background: "var(--vsc-sidebar)", color: "var(--vsc-text)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  <RotateCcw size={15} /> Revoir le parcours
                </button>
                <button onClick={onGoToDashboard}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 8, border: "none", background: "var(--vsc-blue)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 16px rgba(0,122,204,0.35)" }}>
                  <BarChart3 size={15} /> Voir le tableau de bord
                </button>
              </div>
            </div>
            {/* Score summary */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, maxWidth: 640, margin: "0 auto" }}>
              {[
                { icon: <Target size={20} />, label: "Progression", value: `${prog.pct}%`, color: "var(--vsc-blue)" },
                { icon: <CheckCircle2 size={20} />, label: "Questions", value: `${prog.doneQ}/${prog.totalQ}`, color: "var(--vsc-teal)" },
                { icon: <Trophy size={20} />, label: "Score quiz", value: `${prog.correctQuiz}/${prog.totalQuiz}`, color: "#f59e0b" },
              ].map(({ icon, label, value, color }) => (
                <div key={label} style={{ borderRadius: 12, border: "1px solid var(--vsc-border)", background: "var(--vsc-sidebar)", padding: "20px", textAlign: "center" }}>
                  <div style={{ color, marginBottom: 10, display: "flex", justifyContent: "center" }}>{icon}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: "var(--vsc-text)", fontFamily: "JetBrains Mono,monospace" }}>{value}</div>
                  <div style={{ fontSize: 12, color: "#858585", marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



/* ---------------------------------------------------------------------------
   NAV BAR — supprimée, remplacée par le bouton flottant d'ouverture de la sidebar
   --------------------------------------------------------------------------- */

function NavToggleButton({ onSidebarOpen }) {
  return (
    <button
      onClick={onSidebarOpen}
      title="Menu de navigation"
      className="no-print"
      style={{
        position: "fixed", top: 14, left: 14, zIndex: 35,
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 42, height: 42, borderRadius: 10,
        border: "1px solid var(--vsc-border)",
        background: "var(--vsc-header)",
        color: "#858585", cursor: "pointer",
        boxShadow: "0 2px 12px rgba(0,0,0,0.5)",
        transition: "all .15s",
      }}
      onMouseEnter={e => { e.currentTarget.style.background = "var(--vsc-bg)"; e.currentTarget.style.color = "var(--vsc-blue)"; e.currentTarget.style.borderColor = "var(--vsc-blue)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "var(--vsc-header)"; e.currentTarget.style.color = "#858585"; e.currentTarget.style.borderColor = "var(--vsc-border)"; }}>
      <Menu size={18} />
    </button>
  );
}

function HomePage({goto}){
  return(
    <div style={{width:"100%",padding:"70px 20px 80px",animation:"fadein .4s ease"}}>
      <div style={{textAlign:"center",maxWidth:580,margin:"0 auto 48px"}}>
        <span style={{display:"inline-flex",alignItems:"center",gap:6,fontSize:12,fontWeight:600,padding:"5px 14px",borderRadius:20,background:"rgba(0,122,204,0.1)",color:"var(--vsc-blue)",border:"1px solid rgba(0,122,204,0.25)",marginBottom:22,fontFamily:"JetBrains Mono,monospace"}}>
          <GraduationCap size={13}/>Master / Licence 3 — Optimisation numérique
        </span>
        <h1 style={{fontSize:36,fontWeight:800,margin:"0 0 16px",color:"var(--vsc-text)",lineHeight:1.2,letterSpacing:"-0.5px"}}>
          TP4 : Newton, Rosenbrock,<br/><span style={{color:"var(--vsc-blue)"}}>BFGS & DFP</span>
        </h1>
        <p style={{fontSize:15,color:"#858585",lineHeight:1.8,margin:"0 0 32px"}}>Une plateforme interactive pour comprendre, visualiser et résoudre les trois exercices du TP — du calcul du gradient jusqu'à la comparaison des méthodes de quasi-Newton.</p>
        <button onClick={()=>goto("learning")}
          style={{display:"inline-flex",alignItems:"center",gap:8,padding:"12px 28px",borderRadius:8,background:"var(--vsc-blue)",color:"#fff",fontWeight:700,fontSize:15,border:"none",cursor:"pointer",transition:"all 0.2s",boxShadow:"0 4px 20px rgba(0,122,204,0.35)"}}
          onMouseEnter={e=>{e.currentTarget.style.background="#0e639c";e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(0,122,204,0.45)";}}
          onMouseLeave={e=>{e.currentTarget.style.background="var(--vsc-blue)";e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 4px 20px rgba(0,122,204,0.35)";}}>
          Commencer le TP <ChevronRight size={16}/>
        </button>
      </div>
      <div className="grid-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16}}>
        {EXERCISES.map((exo,i)=>(
          <div key={exo.id} onClick={()=>goto("learning",exo.id)}
            style={{borderRadius:12,border:"1px solid var(--vsc-border)",background:"var(--vsc-sidebar)",padding:20,cursor:"pointer",transition:"all 0.2s",animation:`slideup .4s ${i*0.1}s both ease`}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.borderColor=exo.color+"88";e.currentTarget.style.boxShadow="0 8px 28px rgba(0,0,0,0.4)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor="var(--vsc-border)";e.currentTarget.style.boxShadow="none";}}>
            <div style={{width:36,height:36,borderRadius:8,background:exo.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:16,marginBottom:14,fontFamily:"JetBrains Mono,monospace"}}>{exo.num}</div>
            <h3 style={{margin:"0 0 8px",fontSize:14,fontWeight:600,color:"var(--vsc-text)"}}>{exo.title}</h3>
            <p style={{margin:0,fontSize:12,color:"#858585",fontFamily:"JetBrains Mono,monospace"}}>{exo.short}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   EXERCISE SELECT
   --------------------------------------------------------------------------- */

function ExoSelect({state,goto}){
  return(
    <div style={{width:"100%",padding:"70px 20px 80px",animation:"fadein .35s ease"}}>
      <h1 style={{fontSize:22,fontWeight:700,margin:"0 0 6px",color:"var(--vsc-text)"}}>Choisissez un exercice</h1>
      <p style={{fontSize:13,color:"#858585",marginBottom:28,fontFamily:"JetBrains Mono,monospace"}}>Comprendre ➜ Visualiser ➜ S'entraîner ➜ Résoudre ➜ Vérifier</p>
      <div className="grid-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16}}>
        {EXERCISES.map(exo=>{
          const ans=state.answers[exo.id]||{};
          const done=["q1","q2","q3","q4"].filter(k=>ans[k]&&(ans[k].text?.trim()||ans[k].code?.trim())).length;
          const quizDone=Object.keys(state.quiz[exo.id]||{}).length;
          const pct=((done+quizDone)/(4+QUIZZES[exo.id].length))*100;
          return(
            <button key={exo.id} onClick={()=>goto("learning",exo.id)}
              style={{textAlign:"left",borderRadius:12,border:"1px solid var(--vsc-border)",background:"var(--vsc-sidebar)",padding:20,cursor:"pointer",transition:"all 0.2s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.borderColor=exo.color+"88";e.currentTarget.style.boxShadow="0 8px 28px rgba(0,0,0,0.4)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor="var(--vsc-border)";e.currentTarget.style.boxShadow="none";}}>
              <div style={{width:40,height:40,borderRadius:10,background:exo.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:18,marginBottom:14,fontFamily:"JetBrains Mono,monospace"}}>{exo.num}</div>
              <h3 style={{margin:"0 0 8px",fontSize:14,fontWeight:600,color:"var(--vsc-text)"}}>{exo.title}</h3>
              <p style={{margin:"0 0 14px",fontSize:12,color:"#858585",fontFamily:"JetBrains Mono,monospace"}}>{exo.fStr}</p>
              <div style={{display:"flex",alignItems:"center",gap:10,fontSize:12,color:"#858585",marginBottom:10,fontFamily:"JetBrains Mono,monospace"}}>
                <span>{done}/4 questions</span><span>·</span><span>{quizDone}/{QUIZZES[exo.id].length} quiz</span>
              </div>
              <div style={{height:4,borderRadius:2,background:"var(--vsc-border)",overflow:"hidden"}}>
                <div style={{height:"100%",background:exo.color,width:`${pct}%`,transition:"width 0.5s ease",borderRadius:2}}/>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}






/* ---------------------------------------------------------------------------
   MAIN APP — with Sidebar integration
   --------------------------------------------------------------------------- */
export default function App() {
  const [state, setStateRaw] = useState(() => loadState() || defaultState);
  const setState = updater => setStateRaw(prev => typeof updater === "function" ? updater(prev) : updater);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { saveState(state); }, [state]);
  useEffect(() => {
    const t = setInterval(() => setStateRaw(s => ({ ...s, elapsedSec: s.elapsedSec + 1 })), 1000);
    return () => clearInterval(t);
  }, []);

  const prog = computeProgress(state);
  const goto = (page, exoId = null) => setState(s => ({ ...s, page, currentExo: exoId }));

  // Sidebar navigation handler
  const handleSidebarNav = (target, exoId = null) => {
    if (target === "intro" || target === "learning") {
      goto("learning");
    } else if (target === "exo" && exoId) {
      goto("learning", exoId);
    } else if (target === "dashboard") {
      goto("dashboard");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--vsc-bg)", color: "var(--vsc-text)", fontFamily: "Inter,system-ui,sans-serif" }}>
      <style>{GLOBAL_STYLES + NAV_EXTRA_STYLES}</style>

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentExoId={state.currentExo}
        onGoTo={handleSidebarNav}
        state={state}
        setState={setState}
        goto={goto}
      />

      <NavToggleButton onSidebarOpen={() => setSidebarOpen(true)} />

      {state.page === "home"       && <HomePage goto={goto} />}
      {state.page === "learning"   && (
        <LearningPage
          state={state}
          setState={setState}
          onGoToDashboard={() => goto("dashboard")}
        />
      )}
      {state.page === "dashboard"  && <Dashboard state={state} setState={setState} onCertificate={() => goto("certificate")} onReport={() => goto("report")} />}
      {state.page === "certificate"&& <CertificatePage state={state} onBack={() => goto("dashboard")} />}
      {state.page === "report"     && <ReportPage state={state} onBack={() => goto("dashboard")} />}
    </div>
  );
}

