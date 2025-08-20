Create database Difasa;
Use Difasa;

CREATE TABLE Choferes (
    Id int auto_increment primary key,
    Nombre varchar(100) not null  ,
    Telefono varchar(255)
);

CREATE TABLE Rutas (
    Id int auto_increment primary key,
    Nombre varchar(100) not null ,
    Fecha date,
	ChoferId INT NOT NULL,
    FOREIGN KEY (ChoferId) REFERENCES Choferes(Id)
);

CREATE TABLE Puntos (
    Id int auto_increment primary key,
    Direccion varchar(100) not null ,
    Orden int not null,
    Entregado boolean,
	RutaId INT NOT NULL,
    FOREIGN KEY (RutaId) REFERENCES Rutas(Id)
);