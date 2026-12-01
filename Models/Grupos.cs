
namespace MiWebAPI.Models
{
    public class Grupo
    {
        public int IdGrupo { get; set; }

        public string NombreGrupo { get; set; } = string.Empty;

        public string Carrera { get; set; } = string.Empty;

        public byte Cuatrimestre { get; set; }

        public int CantidadAlumnos { get; set; }

        public TimeSpan HoraInicioPreferida { get; set; }

        public TimeSpan HoraFinPreferida { get; set; }
    }
}
