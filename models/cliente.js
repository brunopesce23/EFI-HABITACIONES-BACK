'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Cliente extends Model {
    static associate(models) {
      Cliente.belongsTo(models.Usuario, { foreignKey: 'id_usuario', as: 'usuario' });
      Cliente.hasMany(models.Reserva,   { foreignKey: 'id_cliente',  as: 'reservas' });
    }
  }

  Cliente.init({
    documento_identidad: { type: DataTypes.STRING, allowNull: false },
    telefono:            { type: DataTypes.STRING },
    id_usuario:          { type: DataTypes.INTEGER, allowNull: false, unique: true }
  }, {
    sequelize,
    modelName: 'Cliente',
    tableName: 'Clientes'
  });

  return Cliente;
};
