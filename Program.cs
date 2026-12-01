
using MiWebAPI.Data;
using MiWebAPI.Models;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args);

// Servicios de la API
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Acceso a datos de cada módulo
builder.Services.AddScoped<EmpleadoData>();
builder.Services.AddScoped<DocenteData>();
builder.Services.AddScoped<GrupoData>();
builder.Services.AddScoped<MateriaData>();
builder.Services.AddScoped<AulaData>();
builder.Services.AddScoped<UsuarioData>();

// Protección de contraseñas
builder.Services.AddScoped<
    IPasswordHasher<UsuarioSistema>,
    PasswordHasher<UsuarioSistema>
>();

// Configuración CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("NuevaPolitica", app =>
    {
        app.AllowAnyOrigin()
           .AllowAnyHeader()
           .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configuración de Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Publicar frontend HTML, CSS y JavaScript
app.UseDefaultFiles();
app.UseStaticFiles();

// Middleware
app.UseCors("NuevaPolitica");
app.UseAuthorization();

// Controladores
app.MapControllers();

app.Run();
