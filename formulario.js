const buscador = document.getElementById('buscar-empleado');
const selector = document.getElementById('empleado');
const contador = document.getElementById('resultados-empleados');
const opcionesOriginales = Array.from(selector.options, opcion => ({valor: opcion.value, texto: opcion.textContent, deshabilitada: opcion.disabled}));
const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
function filtrarConductores() {
  const consulta = normalizar(buscador.value);
  const seleccionado = selector.value;
  const coincidencias = opcionesOriginales.slice(1).filter(opcion => normalizar(opcion.texto).includes(consulta));
  selector.replaceChildren();
  const inicial = new Option('Selecciona la respuesta', '', true, !seleccionado || !coincidencias.some(opcion => opcion.valor === seleccionado));
  inicial.disabled = true; selector.add(inicial);
  coincidencias.forEach(opcion => selector.add(new Option(opcion.texto, opcion.valor, false, opcion.valor === seleccionado)));
  contador.textContent = consulta ? (coincidencias.length ? coincidencias.length + (coincidencias.length === 1 ? ' conductor encontrado. Selecciónalo en la lista.' : ' conductores encontrados. Selecciona uno en la lista.') : 'No se encontraron conductores.') : '';
}
buscador.addEventListener('input', filtrarConductores);
const form = document.getElementById('formulario');
const message = document.getElementById('mensaje');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const {url,publishableKey} = window.SUPABASE_CONFIG;
  message.hidden=false;
  if (!url || !publishableKey) { message.textContent='El formulario todavía no está conectado. Contacta al administrador.'; return; }
  const button=form.querySelector('button[type=submit]'); button.disabled=true; message.textContent='Enviando…';
  const f=new FormData(form);
  const data={empleado:f.get('empleado'),destino:f.get('destino'),numero_viaje:f.get('viaje') || null,fecha_viaje:f.get('fecha'),desayuno:Number(f.get('desayuno')),almuerzo:Number(f.get('almuerzo')),cena:Number(f.get('cena')),motivo:f.get('motivo'),comentario:f.get('comentario') || null};
  try {
    const r=await fetch(url.replace(/\/$/,'')+'/rest/v1/reportes',{method:'POST',headers:{'apikey':publishableKey,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(data)});
    if(!r.ok) throw Error('No se pudo guardar');
    message.textContent='Tu reporte se guardó correctamente.'; form.reset(); filtrarConductores();
  } catch(error) { message.textContent='No se pudo confirmar el envío. Revisa tu conexión y consulta al administrador antes de volver a enviar, para evitar duplicados.'; }
  finally { button.disabled=false; }
});

