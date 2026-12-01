
namespace MiWebAPI.Models
{
    public class Aula
    {
        public int IdAula { get; set; }

        public string NombreAula { get; set; } = string.Empty;

        public string TipoAula { get; set; } = string.Empty;

        public int Capacidad { get; set; }

        public string? Ubicacion { get; set; }

        public bool Disponible { get; set; } = true;
    }
}

