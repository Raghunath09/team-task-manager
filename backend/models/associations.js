const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');
const ProjectMember = require('./ProjectMember');

// User - Project associations (many-to-many through ProjectMember)
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'userId' });
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'projectId' });

// Project - Task associations (one-to-many)
Project.hasMany(Task, { foreignKey: 'projectId' });
Task.belongsTo(Project, { foreignKey: 'projectId' });

// User - Task associations (one-to-many) for assigned tasks
User.hasMany(Task, { foreignKey: 'assignedTo' });
Task.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignee' });

// User - Task createdBy association
User.hasMany(Task, { foreignKey: 'createdBy' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

module.exports = { User, Project, Task, ProjectMember };