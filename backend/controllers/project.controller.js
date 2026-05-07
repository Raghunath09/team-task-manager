const { Project, User, ProjectMember, Task } = require('../models/associations');

exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      createdBy: req.user.id
    });

    // Add creator as project admin
    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id,
      role: 'admin'
    });

    res.status(201).json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProjects = async (req, res) => {
  try {
    let projects;
    
    if (req.user.role === 'admin') {
      projects = await Project.findAll({
        include: [
          {
            model: User,
            through: { attributes: [] },
            attributes: ['id', 'name', 'email']
          },
          {
            model: Task,
            attributes: ['id', 'title', 'status']
          }
        ]
      });
    } else {
      projects = await Project.findAll({
        include: [
          {
            model: User,
            through: { attributes: [] },
            where: { id: req.user.id },
            attributes: ['id', 'name', 'email']
          },
          {
            model: Task,
            attributes: ['id', 'title', 'status']
          }
        ]
      });
    }

    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is admin of project or global admin
    const projectMember = await ProjectMember.findOne({
      where: { projectId: project.id, userId: req.user.id }
    });

    if (req.user.role !== 'admin' && (!projectMember || projectMember.role !== 'admin')) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    await project.update(req.body);
    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProjectStats = async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: req.user.role === 'admin' ? {} : { '$Users.id$': req.user.id },
      include: [
        {
          model: User,
          through: { attributes: [] },
          attributes: []
        },
        {
          model: Task,
          attributes: ['status']
        }
      ]
    });

    const stats = projects.map(project => ({
      id: project.id,
      name: project.name,
      totalTasks: project.Tasks.length,
      completedTasks: project.Tasks.filter(t => t.status === 'completed').length,
      pendingTasks: project.Tasks.filter(t => t.status !== 'completed').length
    }));

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};