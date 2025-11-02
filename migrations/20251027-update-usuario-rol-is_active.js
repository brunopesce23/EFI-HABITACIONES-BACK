'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1) Si existía 'moderador', pasarlo a 'empleado' antes de tocar el ENUM
    try {
      await queryInterface.sequelize.query(
        "UPDATE `Usuarios` SET `rol`='empleado' WHERE `rol`='moderador';"
      );
    } catch (_) {}

    // 2) Cambiar ENUM a ('admin','empleado','cliente')
    await queryInterface.changeColumn('Usuarios', 'rol', {
      type: Sequelize.ENUM('admin', 'empleado', 'cliente'),
      allowNull: false,
      defaultValue: 'cliente',
    });

    // 3) Agregar is_active (boolean, default true)
    await queryInterface.addColumn('Usuarios', 'is_active', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Revertir: quitar is_active y volver ENUM a incluir 'moderador'
    await queryInterface.removeColumn('Usuarios', 'is_active');
    await queryInterface.changeColumn('Usuarios', 'rol', {
      type: Sequelize.ENUM('admin', 'moderador', 'cliente'),
      allowNull: false,
      defaultValue: 'cliente',
    });
  }
};
