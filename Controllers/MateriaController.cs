
using Microsoft.AspNetCore.Mvc;
using MiWebAPI.Data;
using MiWebAPI.Models;

namespace MiWebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MateriaController : ControllerBase
    {
        private readonly MateriaData _materiaData;

        public MateriaController(MateriaData materiaData)
        {
            _materiaData = materiaData;
        }

        [HttpGet]
        public async Task<IActionResult> Lista()
        {
            var materias = await _materiaData.Lista();
            return Ok(materias);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> Obtener(int id)
        {
            var materia = await _materiaData.Obtener(id);

            if (materia == null)
                return NotFound(new { mensaje = "Materia no encontrada." });

            return Ok(materia);
        }

        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] Materia materia)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var id = await _materiaData.Crear(materia);

            return Ok(new
            {
                mensaje = "Materia registrada correctamente.",
                idMateria = id
            });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Editar(int id, [FromBody] Materia materia)
        {
            materia.IdMateria = id;

            var actualizado = await _materiaData.Editar(materia);

            if (!actualizado)
                return NotFound(new { mensaje = "Materia no encontrada." });

            return Ok(new { mensaje = "Materia actualizada correctamente." });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Eliminar(int id)
        {
            var eliminado = await _materiaData.Eliminar(id);

            if (!eliminado)
                return NotFound(new { mensaje = "Materia no encontrada." });

            return Ok(new { mensaje = "Materia eliminada correctamente." });
        }
    }
}
