
namespace MiWebAPI.Models
{
    public class Materia
    {
        public int IdMateria { get; set; }

        public string NombreMateria { get; set; } = string.Empty;

        public string Area { get; set; } = string.Empty;

        public int Cuatrimestre { get; set; }

        public int HorasSemanales { get; set; }

        public bool RequiereLaboratorio { get; set; }
    }
}
