"use strict";

const $ = (id) => document.getElementById(id);
const groups = [
  ["VOX","VOX",[
    ["VOX","Activa la transmisión por voz en el equipo físico.",["OFF","ON"]],
    ["Sensibilidad","Ajusta cuánto sonido hace falta para activarlo.",["Baja","Media","Alta"]],
    ["Retardo","Mantiene la transmisión brevemente durante las pausas.",["Corto","Medio","Largo"]]
  ]],
  ["Zone","Zonas",[
    ["Zona","Cambia de grupo de canales guardados.",["Habituales","Práctica"]],
    ["Nombre de zona","Identifica un grupo de memorias. Se puede consultar en el programa de PC."]
  ]],
  ["VFO & CH","Frecuencias y canales",[
    ["Modo","Alterna entre las memorias guardadas y la selección por frecuencia.",["Canal","VFO"]],
    ["Paso","Separación al recorrer frecuencias en VFO.",["5 kHz","6.25 kHz","8.33 kHz","10 kHz","12.5 kHz","20 kHz","25 kHz"]],
    ["Potencia","Nivel de salida seleccionado para transmitir.",["Media","Baja","Alta"]],
    ["Ancho de banda","Ajusta la anchura del canal.",["Estrecho","Ancho"]],
    ["Desplazamiento","En un canal de repetidor, la frecuencia de transmisión puede diferir de la de recepción.",["−","+","OFF"]],
    ["Nombre / memoria","Muestra el nombre y el número de la memoria activa."],
    ["Bloqueo de canal ocupado","Puede evitar la transmisión si el canal está ocupado.",["OFF","ON"]]
  ]],
  ["CTCSS DCS","Tonos y códigos",[
    ["Tono RX","Filtra lo que abre el altavoz según el tono recibido.",["OFF","CTCSS","DCS"]],
    ["Tono TX","Asocia un tono o código a la transmisión.",["OFF","CTCSS","DCS"]],
    ["Búsqueda de tono","Busca el tono usado por la señal recibida."]
  ]],
  ["Radio Set","Ajustes de radio",[
    ["Silenciador","Cuánta señal hace falta para abrir el altavoz.",["3","4","5","6","7","8","9","0","1","2"]],
    ["Escucha triple","Vigila las líneas A, B y C.",["ON","OFF"]],
    ["Modo de escaneo","Decide cuándo sigue buscando tras detectar actividad.",["Tiempo","Portadora","Búsqueda"]],
    ["Bloqueo automático","Bloquea el teclado tras un periodo sin uso.",["OFF","ON"]],
    ["Límite de transmisión","Acota la duración de una transmisión continua.",["60 s","30 s","120 s","180 s"]],
    ["Ahorro de batería","Reduce consumo en espera.",["ON","OFF"]],
    ["Sonido de teclas","Confirma las pulsaciones con un pitido.",["ON","OFF"]],
    ["Aviso de fin","Tono al finalizar una transmisión.",["OFF","ON"]],
    ["Pantalla","Ajustes de luz y presentación.",["Normal","Bajo","Alto"]],
    ["Bluetooth","Conecta con el software móvil compatible.",["ON","OFF"]],
    ["Teclas laterales","En el walkie físico, busca User Key para consultar las pulsaciones cortas y largas asignadas a RADIO, MONI, SCAN y otras funciones."],
    ["Señalización DTMF","Tonos y códigos de identificación o llamada."],
    ["Radio FM","Receptor de emisoras comerciales. En esta práctica, la Tecla lateral 2 tiene asignado el atajo RADIO."]
  ]],
  ["APRS Set","GPS y APRS",[
    ["APRS","Permite configurar datos y balizas APRS.",["OFF","ON"]],
    ["GPS","Permite tomar la posición del receptor GPS.",["OFF","ON"]],
    ["Origen de posición","Elige entre coordenadas fijas o medidas por GPS.",["GPS","Fija"]],
    ["Indicativo y símbolo","Identifican la estación y su representación."],
    ["Tipo de baliza","Determina cómo se inicia el envío de posición.",["Manual","Temporizada"]],
    ["Intervalo","Tiempo entre balizas automáticas.",["1 min","2 min","5 min","10 min","30 min"]],
    ["Frecuencia y banda","Seleccionan dónde se intercambian los paquetes."],
    ["TNC KISS","Modo de intercambio de datos con software compatible.",["OFF","KISS"]]
  ]],
  ["Funciones","Otras funciones documentadas",[
    ["Analizador de espectro","Visualiza actividad cerca de una frecuencia."],
    ["Barrido","Busca señales en un intervalo."],
    ["Copia de frecuencia","Detecta parámetros de una señal cercana."],
    ["Monitor","Abre el silenciador para escuchar señales débiles o ruido."],
    ["Repetidor de banda cruzada","Permite repetir señales entre bandas compatibles."],
    ["NOAA / AM / SSB / CW","Funciones de recepción según banda, firmware y cobertura."],
    ["CPS por USB","Gestiona datos y ajustes desde Windows mediante el cable lateral."]
  ]]
];

const channels = [
  ["007","R 4–RV56","145.70000"],["067","R81 SAN MARC","431.32500"],["066","R94 ZARIA","439.25000"],
  ["001","Práctica A","145.50000"],["002","Práctica B","433.50000"],["003","Práctica C","145.60000"]
];
const letters = "ABC";
const fresh = () => ({
  on:true, locked:true, page:"home", active:0, selected:0, group:0, row:0, editing:false,
  channels:[0,1,2], frequencies:channels.slice(0,3).map((channel) => Number(channel[2])),
  vfo:[false,false,false], values:{}, digits:"", signal:0, fm:93.9, volume:4
});
let state = fresh();
let activeLesson = null;
let signalTimer;
let transmitTimer;

const unlock = ["unlock","Mantén pulsado # hasta que desaparezca el candado.","#","#"];
const openMenu = ["open-menu","Pulsa OK brevemente. En la pantalla aparecen los grupos del menú.","ok","OK"];
const radioSettings = [
  unlock, openMenu,
  ["menu-3","Pulsa abajo para ir de VOX a CTCSS DCS.","down","▼"],
  ["menu-4","Pulsa derecha para seleccionar Radio Set.","right","▶"],
  ["group-4","Pulsa OK para abrir Radio Set. La primera opción es Silenciador.","ok","OK"]
];
const lessons = [
  ["Encender y ajustar el volumen", [
    ["power-off","Pulsa la perilla izquierda de encendido y volumen. La pantalla se apaga.","power","Encendido"],
    ["power-on","Pulsa la misma perilla para encender el equipo. En el real se gira hasta que hace clic.","power","Encendido"],
    ["volume","Mueve el deslizador Volumen. En el walkie físico se ajusta girando esa misma perilla.","volume","Volumen"]
  ]],
  ["Desbloquear y abrir el menú", [unlock,openMenu,["back-home","Pulsa la flecha naranja para volver a la pantalla de canales.","back","↶"]]],
  ["Cambiar de línea y canal", [unlock,["abc","Pulsa A/B/C. Fíjate en qué línea queda resaltada.","abc","A/B/C"],
    ["knob-channel","Pulsa la Perilla de canal, en el centro. Mira el nombre y el número de la nueva memoria.","channel","Perilla de canal"]]],
  ["Pasar de canal a frecuencia", [unlock,["vm","Pulsa V/M para pasar a VFO, donde se introduce una frecuencia directamente.","vm","V/M"],
    ["frequency","Teclea 1 · 4 · 5 · 5 · 0 · 0. La pantalla mostrará 145.50000 MHz.","frequency","145500"]]],
  ["Elegir un canal por su número", [unlock,["memory","Teclea 0 · 6 · 7. El nombre del canal guardado aparecerá en la línea activa.","memory","067"]]],
  ["Escuchar una emisora FM", [unlock,["side","Pulsa la Tecla lateral 2. Es el pulsador liso inferior, marcado con el 4 en el simulador.","side","Lateral 2"],
    ["scan","Pulsa # brevemente. Verás cómo cambia la frecuencia FM al encontrar una emisora de ejemplo.","#","#"]]],
  ["Probar el silenciador", [...radioSettings,
    ["edit-Silenciador","Pulsa OK para editar el umbral que abre el altavoz.","ok","OK"],
    ["draft-Silenciador","Pulsa derecha para subir el umbral un nivel.","right","▶"],
    ["save-Silenciador","Pulsa OK para guardar. La barra del receptor refleja el nuevo umbral.","ok","OK"]]],
  ["Ver una señal y la luz indicadora", [
    ["rx-signal","Pulsa «Simular señal entrante», el botón amarillo de Estado del receptor.","inject","Simular señal"],
    ["indicator","Mira la luz verde encima de la pantalla del walkie, junto a la antena. Pulsa el recuadro amarillo «Luz indicadora».","indicator","Luz indicadora"]
  ]],
  ["Cambiar de zona", [unlock,openMenu,
    ["menu-1","Pulsa derecha para seleccionar Zone. Una zona agrupa canales guardados.","right","▶"],
    ["group-1","Pulsa OK para abrir la lista de ajustes de zona.","ok","OK"],
    ["edit-Zona","Pulsa OK para editar la zona actual.","ok","OK"],
    ["draft-Zona","Pulsa derecha hasta que aparezca Práctica.","right","▶"],
    ["save-Zona","Pulsa OK para guardar la zona de práctica.","ok","OK"],
    ["back-menu","Pulsa la flecha naranja para volver al menú.","back","↶"],
    ["back-home","Pulsa otra vez la flecha naranja. Verás los canales de práctica en A, B y C.","back","↶"]
  ]],
  ["Cancelar un cambio de ajuste", [...radioSettings,
    ["edit-Silenciador","Pulsa OK para editar el silenciador.","ok","OK"],
    ["draft-Silenciador","Pulsa derecha para preparar un valor distinto.","right","▶"],
    ["cancel-edit","Pulsa la flecha naranja. El valor vuelve al anterior porque no has confirmado con OK.","back","↶"]]],
  ["Entender los botones PPT", [unlock,
    ["ptt-A","Pulsa el botón PPT A, el grande y rugoso de arriba. En el simulador verás TX A y la luz roja.","ptt-A","PPT A"]]]
];

const keymap = [
  ["Parte superior",["Volumen","Canal","Antena"],[
    ["Interruptor de encendido/perilla de volumen","Perilla baja de la izquierda. Gírala hasta el clic para encender o apagar y sigue girándola para ajustar el volumen."],
    ["Perilla de canal","Perilla alta del centro. Recorre los canales de la línea seleccionada."],
    ["Antena","A la derecha. Recibe y emite la señal de radio."],
    ["Luz indicadora","Junto a la antena. El simulador la ilumina al recibir una señal o al pulsar un PPT."]
  ]],
  ["Lateral izquierdo",["1 · PPT A","2 · PPT B","3 · PPT C","4 · Lateral 2"],[
    ["Botón PPT A","Grande y rugoso, el primero. Transmite por A al mantenerlo pulsado. Lo verás escrito también como PTT, «pulsar para hablar»."],
    ["Botón PPT B","Pequeño y rugoso, debajo de PPT A. Corresponde a B en el esquema."],
    ["Botón C de PPT","Primer pulsador liso, el tercero. Corresponde a C en el esquema."],
    ["Tecla lateral 2","Pulsador liso inferior. En esta práctica abre la radio FM. La asignación física se consulta en User Key."]
  ]],
  ["Frontal",["OK","▲ ▼ ◀ ▶","↶","A/B/C","V/M","0–9","#","*"],[
    ["Teclado de funciones","OK abre y confirma. Las flechas desplazan la selección. La flecha naranja vuelve o cancela. A/B/C cambia de línea y V/M alterna entre canal y frecuencia."],
    ["Teclado numérico","Introduce números de canal o frecuencias según el modo. Una pulsación larga de # alterna el candado. En la radio FM, una pulsación corta de # busca emisoras en modo frecuencia. El asterisco se usa para señalización y otras funciones según el modo."],
    ["Pantalla de visualización","Muestra las líneas A/B/C, el canal o la frecuencia activa y el estado del equipo."],
    ["Vocero","Es el altavoz. Reproduce el audio recibido y los avisos del equipo."]
  ]]
];

function report(title, explanation, event) {
  $("action-title").textContent = title;
  $("action-text").textContent = explanation;
  if (activeLesson && event === activeLesson.steps[activeLesson.index]?.[0]) activeLesson.index++;
  updateLesson();
  render();
}

function updateLesson() {
  const box = $("lesson-step");
  const hardware = $("lesson-hardware");
  const previous = document.querySelector(".next-control");
  document.querySelectorAll(".next-control").forEach((item) => item.classList.remove("next-control"));
  box.hidden = !activeLesson;
  hardware.hidden = activeLesson?.name !== "Escuchar una emisora FM";
  if (!hardware.hidden) hardware.textContent = "En el walkie real, busca RADIO en User Key para ver qué tecla tiene el atajo y si requiere pulsación corta o larga.";
  if (!activeLesson) return;
  const {steps,index} = activeLesson;
  const step = steps[index];
  $("step-count").textContent = step ? `Paso ${index + 1} de ${steps.length}` : "Prueba completada";
  $("step-progress").max = steps.length;
  $("step-progress").value = index;
  $("step-instruction").textContent = step?.[1] ?? "Puedes elegir otra práctica.";
  $("step-key").hidden = !step;
  if (!step) return;
  const [,,target,label] = step;
  $("step-key").textContent = label;
  const next = target === "frequency" || target === "memory" ? label[state.digits.length] : target;
  const control = $(next) ?? document.querySelector(`[data-key="${next}"]`);
  control?.classList.add("next-control");
  if (control !== previous && ["inject","indicator"].includes(target)) {
    control?.scrollIntoView({block:"nearest"});
  }
}

function setting(group, row) {
  return groups[group][2][row];
}

function value(name, options) {
  if (name === "Modo") return state.vfo[state.active] ? "VFO" : "Canal";
  return state.values[name] ?? options?.[0] ?? "";
}

function frequency() {
  return state.vfo[state.active] ? state.frequencies[state.active] : Number(channels[state.channels[state.active]][2]);
}

function render() {
  const screen = $("screen");
  $("volume-value").textContent = `${state.volume}/10`;
  $("volume").value = state.volume;
  $("signal").value = state.signal;
  $("squelch").value = Number(value("Silenciador", ["3"]));
  const receiving = state.signal >= Math.max(1,$("squelch").value);
  const light = state.on && state.tx ? "tx" : state.on && receiving ? "rx" : "idle";
  $("indicator").dataset.light = light;
  const lightLabel = {tx:"roja, transmisión simulada",rx:"verde, recepción simulada",idle:"apagada"};
  $("indicator").setAttribute("aria-label",`Luz indicadora, ${lightLabel[light]}`);
  $("reception-status").textContent = {
    tx:"TX · Luz roja durante la transmisión simulada",
    rx:"RX · Luz verde al recibir una señal",
    idle:state.signal > 0 && state.on ? "Señal por debajo del umbral · Luz apagada" : "En espera · Luz apagada"
  }[light];
  if (!state.on) {
    screen.innerHTML = '<div class="off">Equipo apagado</div>';
    $("current").textContent = "Apagado";
    return;
  }
  const channel = channels[state.channels[state.active]];
  const mode = state.vfo[state.active] ? "VFO" : `Canal ${channel[0]}`;
  const status = state.tx ? `TX ${state.tx} · Simulado` : receiving ? "RX · señal simulada" : "En escucha";
  let content = "";
  if (state.page === "home") {
    content = state.channels.map((id, index) => {
      const [number,name,mhz] = channels[id];
      const tuning = state.vfo[index];
      const displayed = tuning ? state.frequencies[index].toFixed(5) : mhz;
      const active = index === state.active;
      const rssi = active ? `<div class="live-rssi"><span>RSSI</span><meter min="0" max="10" value="${state.signal}" aria-label="Fuerza de la señal en la línea activa"></meter></div>` : "";
      return `<div class="channel-line${active ? " active" : ""}"><strong>${letters[index]}</strong>${tuning ? "VFO" : name}<small>${active && state.digits ? state.digits.padEnd(tuning ? 6 : 3,"·") : displayed + " MHz"} ${tuning ? "" : " · " + number}</small>${rssi}</div>`;
    }).join("");
  } else if (state.page === "menu") {
    content = '<div class="screen-grid">' + groups.slice(0,6).map(([label],index) =>
      `<span class="${index === state.selected ? "selected" : ""}">${label}</span>`).join("") + "</div>";
  } else if (state.page === "settings") {
    const list = groups[state.group][2];
    const first = Math.max(0, Math.min(state.row - 1, list.length - 4));
    content = `<strong>${groups[state.group][0]}</strong>` + list.slice(first,first+4).map(([name,,options],index) =>
      `<div class="screen-row ${first+index === state.row ? "selected" : ""}"><span>${name}</span><b>${first+index === state.row && state.editing ? state.pending : value(name,options)}</b></div>`).join("");
  } else {
    content = `<div class="display-large">Radio FM<br><strong>${state.fm.toFixed(1)} MHz</strong><small><br>${state.digits || "# · Buscar"}</small></div>`;
  }
  screen.innerHTML = `<div class="screen-top"><span class="${state.tx ? "tx" : ""}">${status}</span><span>▰▰▰</span></div><div class="screen-main">${content}</div><div class="screen-foot"><span>${state.page === "settings" && state.editing ? "Editar · OK confirma" : "A / B / C"}</span><span>${state.locked ? "🔒 Bloqueado" : "Desbloqueado"}</span></div>`;
  $("current").textContent = state.page === "fm" ? `FM · ${state.fm.toFixed(1)} MHz` : `${letters[state.active]} · ${mode} · ${frequency().toFixed(5)} MHz`;
}

function rotate(direction, fromKnob = false) {
  if (state.page === "fm") {
    state.fm = Math.min(108, Math.max(64,state.fm + direction / 10));
    return report("Sintonía FM", "La frecuencia cambia en décimas de MHz.");
  }
  if (state.vfo[state.active]) {
    const step = parseFloat(value("Paso",["5 kHz"])) / 1000;
    state.frequencies[state.active] = Math.min(999,Math.max(0,state.frequencies[state.active] + direction * step));
    return report("Sintonía VFO", "Recorres frecuencias con el paso seleccionado.", "channel");
  }
  state.channels[state.active] = (state.channels[state.active] + direction + channels.length) % channels.length;
  report("Cambio de canal", "La línea activa muestra el nombre, la frecuencia y el número del nuevo canal.", fromKnob ? "knob-channel" : "channel");
}

function navigate(key) {
  const direction = ["up","left"].includes(key) ? -1 : 1;
  if (state.page === "menu") {
    const movement = ["up","down"].includes(key) ? 3 : direction;
    state.selected = (state.selected + movement + 6) % 6;
    return report(groups[state.selected][1], "Pulsa OK para abrir este grupo.",`menu-${state.selected}`);
  }
  if (state.page !== "settings") return rotate(direction);
  const [name, description, options] = setting(state.group,state.row);
  if (state.editing && options) {
    const index = (options.indexOf(state.pending) + direction + options.length) % options.length;
    state.pending = options[index];
    return report(name,`${description} Selección: ${state.pending}. Pulsa OK para confirmar o Atrás para cancelar.`,`draft-${name}`);
  }
  const list = groups[state.group][2];
  state.row = (state.row + direction + list.length) % list.length;
  report(list[state.row][0],list[state.row][1]);
}

function confirm() {
  if (state.page === "home") {
    state.page = "menu";
    return report("Menú principal","Las flechas mueven el resaltado. OK abre el grupo seleccionado.","open-menu");
  }
  if (state.page === "menu") {
    state.page = "settings";
    state.group = state.selected;
    state.row = 0;
    return report(groups[state.group][1],setting(state.group,0)[1],`group-${state.group}`);
  }
  if (state.page === "fm") return report("Radio de emisoras","Escribe cuatro cifras para sintonizar, por ejemplo 0995 para 99.5 MHz, o pulsa # para buscar.");
  const [name,description,options] = setting(state.group,state.row);
  if (!options) return report(name,description);
  if (!state.editing) {
    state.editing = true;
    state.pending = value(name,options);
    return report(name,description + " Usa las flechas y confirma con OK.",`edit-${name}`);
  }
  state.editing = false;
  state.values[name] = state.pending;
  if (name === "Modo") state.vfo[state.active] = state.pending === "VFO";
  if (name === "Zona") state.channels = state.pending === "Práctica" ? [3,4,5] : [0,1,2];
  report(name + " · " + state.pending,description,`save-${name}`);
}

function digit(number) {
  if (state.page === "fm") {
    state.digits += number;
    if (state.digits.length === 4) {
      const mhz = Number(state.digits) / 10;
      state.digits = "";
      if (mhz < 64 || mhz > 108) return report("Frecuencia FM fuera de rango","Prueba con 0995 para sintonizar 99.5 MHz.");
      state.fm = mhz;
    }
    return report("Sintonía directa","Introduce cuatro cifras para seleccionar una frecuencia FM.");
  }
  if (state.page !== "home") return report("Teclado numérico","En este menú usa las flechas y OK.");
  const tuning = state.vfo[state.active];
  state.digits += number;
  let completed;
  if (state.digits.length === (tuning ? 6 : 3)) {
    const input = state.digits;
    state.digits = "";
    if (tuning) {
      state.frequencies[state.active] = Number(input) / 1000;
      if (input === "145500") completed = "frequency";
    }
    else {
      const index = channels.findIndex(([id]) => id === input);
      if (index < 0) return report("Memoria no disponible","Prueba 007, 067, 066, 001, 002 o 003.");
      state.channels[state.active] = index;
      if (input === "067") completed = "memory";
    }
  }
  report(tuning ? "Frecuencia directa" : "Selección de memoria", tuning ? "Escribe seis cifras, por ejemplo 145500 para 145.500 MHz." : "Escribe el número de la memoria con tres cifras.",completed);
}

function keypress(key, long = false) {
  if (key === "antenna") return report("Antena","Está a la derecha de la perilla de canal. Es el elemento por el que la radio recibe y emite la señal.");
  if (key === "indicator") {
    if (lessonExpects("indicator")) expireSignal();
    return report("Luz indicadora","Verde y RX indican recepción. Rojo y TX indican transmisión. En el walkie físico, la luz es un indicador que se mira.", "indicator");
  }
  if (key === "power") {
    state.on = !state.on;
    state.page = "home";
    state.editing = false;
    state.digits = "";
    state.tx = null;
    return report("Interruptor de encendido/perilla de volumen",state.on ? "El equipo muestra las tres líneas. Usa el deslizador para ajustar el volumen simulado." : "El equipo virtual se ha apagado.",state.on ? "power-on" : "power-off");
  }
  if (!state.on) return report("Equipo apagado","Pulsa Encendido para continuar.");
  if (key === "#" && long) {
    state.locked = !state.locked;
    return report(state.locked ? "Teclado bloqueado" : "Teclado desbloqueado","Una pulsación larga de # alterna el candado.",state.locked ? null : "unlock");
  }
  if (state.locked) return report("Teclado bloqueado","Mantén pulsado #, en la esquina inferior derecha, hasta que desaparezca el candado.");
  if (key === "ok") return confirm();
  if (["up","down","left","right"].includes(key)) return navigate(key);
  if (key === "back") {
    if (state.digits) {
      state.digits = "";
      return report("Atrás · entrada borrada","Puedes volver a introducir las cifras.");
    }
    if (state.editing) {
      state.editing = false;
      return report("Atrás · cambio cancelado","El valor anterior sigue guardado.","cancel-edit");
    }
    state.page = state.page === "settings" ? "menu" : "home";
    return report("Atrás","Has vuelto un nivel.",`back-${state.page}`);
  }
  if (key === "abc") {
    if (state.page !== "home") return report("Selector A/B/C","Vuelve a la pantalla de canales para elegir una de las tres líneas.");
    state.active = (state.active + 1) % 3;
    state.digits = "";
    return report("Línea " + letters[state.active] + " seleccionada","El resaltado indica el canal o la frecuencia que estás manejando.","abc");
  }
  if (key === "vm") {
    if (state.page !== "home") return report("V/M","Vuelve a la pantalla principal para alternar canal y VFO.");
    state.vfo[state.active] = !state.vfo[state.active];
    state.digits = "";
    return report(state.vfo[state.active] ? "Modo VFO" : "Modo canal","VFO permite seleccionar una frecuencia. En modo canal eliges una memoria guardada.","vm");
  }
  if (key === "channel") {
    if (["menu","settings"].includes(state.page)) return navigate("down");
    return rotate(1,true);
  }
  if (key === "side") {
    state.page = state.page === "fm" ? "home" : "fm";
    state.editing = false;
    state.digits = "";
    return report("Tecla lateral 2 · RADIO","Es el pulsador liso inferior. En el simulador abre o cierra la radio FM. En tu equipo el atajo depende de User Key.",state.page === "fm" ? "side" : null);
  }
  if (key.startsWith("ptt-")) {
    state.tx = key.at(-1);
    clearTimeout(transmitTimer);
    transmitTimer = setTimeout(() => { state.tx = null; render(); }, 1400);
    const name = state.tx === "C" ? "Botón C de PPT" : `Botón PPT ${state.tx}`;
    return report(name,"En el equipo físico, mantén pulsado para hablar y suelta para escuchar. Aquí se iluminan TX y la luz indicadora.",key);
  }
  if (key === "#" && state.page === "fm") {
    state.fm = [88.1,93.9,99.5,104.7].find((station) => station > state.fm) ?? 88.1;
    state.digits = "";
    return report("Búsqueda FM","La pantalla muestra una emisora de ejemplo. En el equipo físico la sintonía depende de la señal que llegue a la antena.","scan");
  }
  if (/^\d$/.test(key)) return digit(key);
  report(key === "*" ? "Tecla asterisco" : "Tecla #",key === "*" ? "Forma parte del teclado de señalización. Su función depende del modo." : "Mantén pulsado para cambiar el bloqueo. En FM, una pulsación breve busca emisoras.");
}

function drawCatalog(query = "") {
  const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"");
  const term = normalize(query.trim());
  const results = groups.map(([label, title, list]) => {
    const matches = list.filter(([name,description]) => normalize(`${label} ${title} ${name} ${description}`).includes(term));
    if (!matches.length) return "";
    return `<details class="group" ${term ? "open" : ""}><summary>${title}</summary><dl>${matches.map(([name,description]) =>
      `<dt>${name}</dt><dd>${description}</dd>`).join("")}</dl></details>`;
  }).join("");
  $("catalog-grid").innerHTML = results || "<p>No hay ajustes que coincidan.</p>";
}

$("number-keys").innerHTML = [..."123456789*0#"].map((key) => `<button data-key="${key}" ${key === "#" ? 'aria-label="#, mantener pulsado para bloquear o desbloquear"' : ""}>${key}${key === "#" ? " ▣" : ""}</button>`).join("");
$("lessons").innerHTML = lessons.map(([name],index) => `<button data-lesson="${index}" aria-pressed="false">${name}</button>`).join("");

let holdTimer;
let heldButton;
let longPressed = false;
document.querySelector(".device").addEventListener("pointerdown",(event) => {
  const button = event.target.closest('button[data-key="#"]');
  if (!button || event.button !== 0) return;
  heldButton = button;
  longPressed = false;
  holdTimer = setTimeout(() => {
    longPressed = true;
    document.querySelector(".latest")?.classList.remove("latest");
    button.classList.add("latest");
    keypress("#",true);
  },600);
});
window.addEventListener("pointerup",() => clearTimeout(holdTimer));
window.addEventListener("pointercancel",() => {
  clearTimeout(holdTimer);
  heldButton = null;
  longPressed = false;
});
document.querySelector(".device").addEventListener("click",(event) => {
  const button = event.target.closest("button[data-key]");
  if (!button) return;
  const alreadyHandled = event.detail > 0 && button === heldButton && longPressed;
  heldButton = null;
  longPressed = false;
  if (alreadyHandled) return;
  document.querySelector(".latest")?.classList.remove("latest");
  button.classList.add("latest");
  keypress(button.dataset.key,button.dataset.key === "#" && event.detail === 0 && state.page !== "fm");
});
$("volume").addEventListener("input",(event) => {
  state.volume = Number(event.target.value);
  report("Volumen · " + state.volume + "/10","En el walkie físico se ajusta girando la perilla de encendido.","volume");
});

function lessonExpects(event) {
  return activeLesson?.steps[activeLesson.index]?.[0] === event;
}

function expireSignal() {
  clearTimeout(signalTimer);
  signalTimer = setTimeout(() => { state.signal = 0; render(); },5000);
}

$("inject").addEventListener("click",() => {
  if (!state.on) return report("Equipo apagado","Enciende el walkie para ver la recepción.");
  const guided = lessonExpects("rx-signal") || lessonExpects("indicator");
  state.signal = !guided && state.signal === 6 ? 2 : 6;
  const opens = state.signal >= Math.max(1,$("squelch").value);
  report(opens ? "Ha entrado una señal" : "La señal queda por debajo del umbral","El medidor muestra la fuerza de la señal. Si supera el umbral, aparece RX y la luz indicadora se pone verde.","rx-signal");
  if (!guided) expireSignal();
});
$("lessons").addEventListener("click",(event) => {
  const button = event.target.closest("[data-lesson]");
  if (!button) return;
  const [name,steps] = lessons[Number(button.dataset.lesson)];
  document.querySelectorAll("[data-lesson]").forEach((item) => item.setAttribute("aria-pressed",String(item === button)));
  activeLesson = {name,steps,index:0};
  reset(name,"Sigue el paso de la guía y busca el control resaltado en amarillo.");
});

function reset(title, description) {
  clearTimeout(signalTimer);
  clearTimeout(transmitTimer);
  clearTimeout(holdTimer);
  document.querySelector(".latest")?.classList.remove("latest");
  state = fresh();
  report(title,description);
}

$("reset").addEventListener("click",() => {
  activeLesson = null;
  document.querySelectorAll("[data-lesson]").forEach((item) => item.setAttribute("aria-pressed","false"));
  reset("Tres líneas, una seleccionada","Mantén pulsado # para desbloquear el teclado y empezar a explorar.");
});
$("search").addEventListener("input",(event) => drawCatalog(event.target.value));
$("keymap-grid").innerHTML = keymap.map(([title,labels,items]) =>
  `<article class="group"><h3>${title}</h3><div class="layout-strip" aria-hidden="true">${labels.map((label) =>
    `<span>${label}</span>`).join("")}</div><dl>${items.map(([name,description]) =>
    `<dt>${name}</dt><dd>${description}</dd>`).join("")}</dl></article>`
).join("");
drawCatalog();
render();
