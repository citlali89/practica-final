
using MiWebAPI.Models;
using System.Data;
using System.Data.SqlClient;

namespace MiWebAPI.Data
{
    public class UsuarioData
    {
        private readonly string _connectionString;

        public UsuarioData(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("CadenaSQL")
                ?? throw new InvalidOperationException(
                    "No se encontró la cadena de conexión CadenaSQL."
                );
        }

        // Buscar una cuenta por correo
        public async Task<UsuarioSistema?> ObtenerPorCorreo(string correo)
        {
            using SqlConnection conexion = new SqlConnection(_connectionString);
            await conexion.OpenAsync();

            using SqlCommand comando = new SqlCommand(
                @"SELECT IdUsuario, NombreCompleto, Correo,
                         PasswordHash, Rol, Activo, FechaRegistro, IdDocente
                  FROM dbo.UsuarioSistema
                  WHERE Correo = @Correo",
                conexion
            );

            comando.Parameters.Add("@Correo", SqlDbType.NVarChar, 300)
                .Value = correo;

            using SqlDataReader reader = await comando.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
                return null;

            return MapearUsuario(reader);
        }

        // Listar cuentas registradas
        public async Task<List<UsuarioSistema>> Lista()
        {
            List<UsuarioSistema> lista = new();

            using SqlConnection conexion = new SqlConnection(_connectionString);
            await conexion.OpenAsync();

            using SqlCommand comando = new SqlCommand(
                @"SELECT IdUsuario, NombreCompleto, Correo,
                         PasswordHash, Rol, Activo, FechaRegistro, IdDocente
                  FROM dbo.UsuarioSistema
                  ORDER BY NombreCompleto",
                conexion
            );

            using SqlDataReader reader = await comando.ExecuteReaderAsync();

            while (await reader.ReadAsync())
                lista.Add(MapearUsuario(reader));

            return lista;
        }

        // Crear una nueva cuenta
        public async Task<int> Crear(UsuarioSistema usuario)
        {
            using SqlConnection conexion = new SqlConnection(_connectionString);
            await conexion.OpenAsync();

            using SqlCommand comando = new SqlCommand(
                @"INSERT INTO dbo.UsuarioSistema
                  (NombreCompleto, Correo, PasswordHash, Rol, IdDocente)
                  VALUES
                  (@NombreCompleto, @Correo, @PasswordHash, @Rol, @IdDocente);

                  SELECT CAST(SCOPE_IDENTITY() AS INT);",
                conexion
            );

            comando.Parameters.Add("@NombreCompleto", SqlDbType.NVarChar, 300)
                .Value = usuario.NombreCompleto;

            comando.Parameters.Add("@Correo", SqlDbType.NVarChar, 300)
                .Value = usuario.Correo;

            comando.Parameters.Add("@PasswordHash", SqlDbType.NVarChar, 1000)
                .Value = usuario.PasswordHash;

            comando.Parameters.Add("@Rol", SqlDbType.NVarChar, 40)
                .Value = usuario.Rol;

            comando.Parameters.Add("@IdDocente", SqlDbType.Int)
                .Value = usuario.IdDocente.HasValue
                    ? usuario.IdDocente.Value
                    : DBNull.Value;

            return Convert.ToInt32(await comando.ExecuteScalarAsync());
        }

        // Cambiar estado de una cuenta
        public async Task<bool> CambiarEstado(int id, bool activo)
        {
            using SqlConnection conexion = new SqlConnection(_connectionString);
            await conexion.OpenAsync();

            using SqlCommand comando = new SqlCommand(
                @"UPDATE dbo.UsuarioSistema
                  SET Activo = @Activo
                  WHERE IdUsuario = @IdUsuario",
                conexion
            );

            comando.Parameters.Add("@Activo", SqlDbType.Bit).Value = activo;
            comando.Parameters.Add("@IdUsuario", SqlDbType.Int).Value = id;

            return await comando.ExecuteNonQueryAsync() > 0;
        }

        // Convertir resultado SQL a modelo
        private static UsuarioSistema MapearUsuario(SqlDataReader reader)
        {
            return new UsuarioSistema
            {
                IdUsuario = Convert.ToInt32(reader["IdUsuario"]),
                NombreCompleto = reader["NombreCompleto"].ToString()!,
                Correo = reader["Correo"].ToString()!,
                PasswordHash = reader["PasswordHash"].ToString()!,
                Rol = reader["Rol"].ToString()!,
                Activo = Convert.ToBoolean(reader["Activo"]),
                FechaRegistro = Convert.ToDateTime(reader["FechaRegistro"]),
                IdDocente = reader["IdDocente"] == DBNull.Value
                    ? null
                    : Convert.ToInt32(reader["IdDocente"])
            };
        }
    }
}
