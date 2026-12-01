
using Microsoft.AspNetCore.Mvc;
using MiWebAPI.Data;
using MiWebAPI.Models;

namespace MiWebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AulaController : ControllerBase
    {
        private readonly AulaData _aulaData;

        public AulaController(AulaData aulaData)
        {
            _aulaData = aulaData;
        }

        // ========================================
        // LISTAR AULAS
        // GET: api/Aula
        // ========================================
        [HttpGet]
        public async Task<IActionResult> Lista()
        {
            var aulas = await _aulaData.Lista();
            return Ok(aulas);
        }

        // ========================================
        // OBTENER AULA POR ID
        // GET: api/Aula/1
        // ========================================
        [HttpGet("{id:int}")]
        public async Task<IActionResult> Obtener(int id)
        {
            var aula = await _aulaData.Obtener(id);

            if (aula == null)
                return NotFound(new { mensaje = "Aula no encontrada." });

            return Ok(aula);
        }

        // ========================================
        // REGISTRAR AULA
        // POST: api/Aula
        // ========================================
        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] Aula aula)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var id = await _aulaData.Crear(aula);

            return Ok(new
            {
                mensaje = "Aula registrada correctamente.",
                idAula = id
            });
        }

        // ========================================
        // EDITAR AULA
        // PUT: api/Aula/1
        // ========================================
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Editar(int id, [FromBody] Aula aula)
        {
            aula.IdAula = id;

            var actualizado = await _aulaData.Editar(aula);

            if (!actualizado)
                return NotFound(new { mensaje = "Aula no encontrada." });

            return Ok(new { mensaje = "Aula actualizada correctamente." });
        }

        // ========================================
        // ELIMINAR AULA
        // DELETE: api/Aula/1
        // ========================================
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Eliminar(int id)
        {
            var eliminado = await _aulaData.Eliminar(id);

            if (!eliminado)
                return NotFound(new { mensaje = "Aula no encontrada." });

            return Ok(new { mensaje = "Aula eliminada correctamente." });
        }
    }
}
