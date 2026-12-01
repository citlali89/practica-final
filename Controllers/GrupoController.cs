using Microsoft.AspNetCore.Mvc;
using MiWebAPI.Data;
using MiWebAPI.Models;

namespace MiWebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GrupoController : ControllerBase
    {
        private readonly GrupoData _grupoData;

        public GrupoController(GrupoData grupoData)
        {
            _grupoData = grupoData;
        }

        // GET: api/Grupo
        [HttpGet]
        public async Task<IActionResult> Lista()
        {
            var lista = await _grupoData.Lista();
            return Ok(lista);
        }

        // GET: api/Grupo/1
        [HttpGet("{id}")]
        public async Task<IActionResult> Obtener(int id)
        {
            if (id <= 0)
                return BadRequest("El ID del grupo no es válido.");

            var grupo = await _grupoData.Obtener(id);

            if (grupo.IdGrupo == 0)
                return NotFound("No se encontró el grupo.");

            return Ok(grupo);
        }

        // POST: api/Grupo
        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] Grupo objeto)
        {
            if (objeto == null)
                return BadRequest("No se recibieron datos.");

            if (string.IsNullOrWhiteSpace(objeto.NombreGrupo))
                return BadRequest("El nombre del grupo es obligatorio.");

            if (string.IsNullOrWhiteSpace(objeto.Carrera))
                return BadRequest("La carrera es obligatoria.");

            if (objeto.Cuatrimestre < 1 || objeto.Cuatrimestre > 10)
                return BadRequest("El cuatrimestre debe estar entre 1 y 10.");

            if (objeto.CantidadAlumnos <= 0)
                return BadRequest("La cantidad de alumnos debe ser mayor a cero.");

            if (objeto.HoraFinPreferida <= objeto.HoraInicioPreferida)
                return BadRequest("La hora de fin debe ser posterior a la hora de inicio.");

            var respuesta = await _grupoData.Crear(objeto);

            if (!respuesta.IsSuccess)
                return BadRequest(respuesta);

            return Ok(respuesta);
        }

        // PUT: api/Grupo/1
        [HttpPut("{id}")]
        public async Task<IActionResult> Editar(int id, [FromBody] Grupo objeto)
        {
            if (objeto == null)
                return BadRequest("No se recibieron datos.");

            if (id <= 0 || id != objeto.IdGrupo)
                return BadRequest("El ID del grupo no es válido o no coincide.");

            if (string.IsNullOrWhiteSpace(objeto.NombreGrupo))
                return BadRequest("El nombre del grupo es obligatorio.");

            if (string.IsNullOrWhiteSpace(objeto.Carrera))
                return BadRequest("La carrera es obligatoria.");

            if (objeto.Cuatrimestre < 1 || objeto.Cuatrimestre > 10)
                return BadRequest("El cuatrimestre debe estar entre 1 y 10.");

            if (objeto.CantidadAlumnos <= 0)
                return BadRequest("La cantidad de alumnos debe ser mayor a cero.");

            if (objeto.HoraFinPreferida <= objeto.HoraInicioPreferida)
                return BadRequest("La hora de fin debe ser posterior a la hora de inicio.");

            var respuesta = await _grupoData.Editar(objeto);

            if (!respuesta.IsSuccess)
                return BadRequest(respuesta);

            return Ok(respuesta);
        }

        // DELETE: api/Grupo/1
        [HttpDelete("{id}")]
        public async Task<IActionResult> Eliminar(int id)
        {
            if (id <= 0)
                return BadRequest("El ID del grupo no es válido.");

            var respuesta = await _grupoData.Eliminar(id);

            if (!respuesta.IsSuccess)
                return BadRequest(respuesta);

            return Ok(respuesta);
        }
    }
}