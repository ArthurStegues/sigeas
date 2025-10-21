// Dados mocados para simular um backend
const mockData = {
    // Usuários do sistema
    users: [
        {
            id: 1,
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            name: 'Arthur Administrador',
            email: 'admin@educadev.com'
        },
        {
            id: 2,
            username: 'professor',
            password: 'prof123',
            role: 'teacher',
            name: 'Gabriel Silva',
            email: 'gabriel@educadev.com'
        },
        {
            id: 3,
            username: 'aluno',
            password: 'aluno123',
            role: 'student',
            name: 'Lucas Santos',
            email: 'lucas@educadev.com'
        },
        {
            id: 4,
            username: 'prof2',
            password: 'prof123',
            role: 'teacher',
            name: 'Raul Oliveira',
            email: 'raul@educadev.com'
        },
        {
            id: 5,
            username: 'maria',
            password: 'aluno123',
            role: 'student',
            name: 'Maria Costa',
            email: 'maria@educadev.com'
        }
    ],

    // Turmas
    turmas: [
        {
            id: 1,
            nome: 'Frontend Avançado',
            codigo: 'FRONT-2024-1',
            descricao: 'Turma de desenvolvimento frontend com React, Vue e Angular',
            professorId: 2,
            ativa: true,
            dataInicio: '2024-02-01',
            dataFim: '2024-06-30'
        },
        {
            id: 2,
            nome: 'Backend com Node.js',
            codigo: 'BACK-2024-1',
            descricao: 'Desenvolvimento backend com Node.js, Express e MongoDB',
            professorId: 4,
            ativa: true,
            dataInicio: '2024-02-01',
            dataFim: '2024-06-30'
        },
        {
            id: 3,
            nome: 'Fullstack JavaScript',
            codigo: 'FULL-2024-1',
            descricao: 'Curso completo de desenvolvimento fullstack',
            professorId: 2,
            ativa: true,
            dataInicio: '2024-03-01',
            dataFim: '2024-08-30'
        }
    ],

    // Professores (dados adicionais além dos users)
    professores: [
        {
            id: 2,
            especialidade: 'Frontend Development',
            formacao: 'Ciências da Computação',
            experiencia: '5 anos',
            turmasIds: [1, 3]
        },
        {
            id: 4,
            especialidade: 'Backend Development',
            formacao: 'Engenharia de Software',
            experiencia: '6 anos',
            turmasIds: [2]
        }
    ],

    // Alunos (dados adicionais além dos users)
    alunos: [
        {
            id: 3,
            matricula: '2024001',
            turmaId: 1,
            dataMatricula: '2024-01-15',
            status: 'ativo'
        },
        {
            id: 5,
            matricula: '2024002',
            turmaId: 2,
            dataMatricula: '2024-01-20',
            status: 'ativo'
        }
    ],

    // Presenças
    presencas: [
        {
            id: 1,
            alunoId: 3,
            turmaId: 1,
            data: '2024-09-01',
            presente: true
        },
        {
            id: 2,
            alunoId: 3,
            turmaId: 1,
            data: '2024-09-02',
            presente: true
        },
        {
            id: 3,
            alunoId: 3,
            turmaId: 1,
            data: '2024-09-03',
            presente: false
        },
        {
            id: 4,
            alunoId: 3,
            turmaId: 1,
            data: '2024-09-04',
            presente: true
        },
        {
            id: 5,
            alunoId: 3,
            turmaId: 1,
            data: '2024-09-05',
            presente: true
        },
        {
            id: 6,
            alunoId: 5,
            turmaId: 2,
            data: '2024-09-01',
            presente: true
        },
        {
            id: 7,
            alunoId: 5,
            turmaId: 2,
            data: '2024-09-02',
            presente: false
        },
        {
            id: 8,
            alunoId: 5,
            turmaId: 2,
            data: '2024-09-03',
            presente: true
        }
    ],

    // Notas
    notas: [
        {
            id: 1,
            alunoId: 3,
            turmaId: 1,
            nota1: 8.5,
            nota2: 9.0,
            mediaFinal: 8.75
        },
        {
            id: 2,
            alunoId: 5,
            turmaId: 2,
            nota1: 7.5,
            nota2: 8.0,
            mediaFinal: 7.75
        }
    ]
};

// Funções utilitárias para manipular os dados
const dataUtils = {
    // Gerar próximo ID para uma entidade
    getNextId: function(entityName) {
        const entities = mockData[entityName];
        if (!entities || entities.length === 0) return 1;
        return Math.max(...entities.map(item => item.id)) + 1;
    },

    // Buscar usuário por username e password
    findUser: function(username, password) {
        return mockData.users.find(user => 
            user.username === username && user.password === password
        );
    },

    // Buscar usuário por ID
    getUserById: function(id) {
        return mockData.users.find(user => user.id === id);
    },

    // Buscar turma por ID
    getTurmaById: function(id) {
        return mockData.turmas.find(turma => turma.id === id);
    },

    // Buscar turmas de um professor
    getTurmasByProfessor: function(professorId) {
        const professor = mockData.professores.find(p => p.id === professorId);
        if (!professor) return [];
        
        return mockData.turmas.filter(turma => 
            professor.turmasIds.includes(turma.id)
        );
    },

    // Buscar alunos de uma turma
    getAlunosByTurma: function(turmaId) {
        const alunosIds = mockData.alunos
            .filter(aluno => aluno.turmaId === turmaId)
            .map(aluno => aluno.id);
        
        return mockData.users.filter(user => 
            alunosIds.includes(user.id) && user.role === 'student'
        );
    },

    // Buscar turma de um aluno
    getTurmaByAluno: function(alunoId) {
        const aluno = mockData.alunos.find(a => a.id === alunoId);
        if (!aluno) return null;
        
        return mockData.turmas.find(turma => turma.id === aluno.turmaId);
    },

    // Buscar presenças de um aluno
    getPresencasByAluno: function(alunoId) {
        return mockData.presencas.filter(presenca => presenca.alunoId === alunoId);
    },

    // Buscar notas de um aluno
    getNotasByAluno: function(alunoId) {
        return mockData.notas.find(nota => nota.alunoId === alunoId);
    },

    // Adicionar nova turma
    addTurma: function(turma) {
        turma.id = this.getNextId('turmas');
        mockData.turmas.push(turma);
        return turma;
    },

    // Atualizar turma
    updateTurma: function(id, updatedTurma) {
        const index = mockData.turmas.findIndex(turma => turma.id === id);
        if (index !== -1) {
            mockData.turmas[index] = { ...mockData.turmas[index], ...updatedTurma };
            return mockData.turmas[index];
        }
        return null;
    },

    // Remover turma
    deleteTurma: function(id) {
        const index = mockData.turmas.findIndex(turma => turma.id === id);
        if (index !== -1) {
            mockData.turmas.splice(index, 1);
            return true;
        }
        return false;
    },

    // Adicionar novo professor
    addProfessor: function(user, professorData) {
        user.id = this.getNextId('users');
        user.role = 'teacher';
        mockData.users.push(user);
        
        professorData.id = user.id;
        professorData.turmasIds = professorData.turmasIds || [];
        mockData.professores.push(professorData);
        
        return { user, professorData };
    },

    // Atualizar professor
    updateProfessor: function(id, userData, professorData) {
        const userIndex = mockData.users.findIndex(user => user.id === id);
        const professorIndex = mockData.professores.findIndex(prof => prof.id === id);
        
        if (userIndex !== -1) {
            mockData.users[userIndex] = { ...mockData.users[userIndex], ...userData };
        }
        
        if (professorIndex !== -1) {
            mockData.professores[professorIndex] = { ...mockData.professores[professorIndex], ...professorData };
        }
        
        return { user: mockData.users[userIndex], professor: mockData.professores[professorIndex] };
    },

    // Remover professor
    deleteProfessor: function(id) {
        const userIndex = mockData.users.findIndex(user => user.id === id);
        const professorIndex = mockData.professores.findIndex(prof => prof.id === id);
        
        if (userIndex !== -1) {
            mockData.users.splice(userIndex, 1);
        }
        
        if (professorIndex !== -1) {
            mockData.professores.splice(professorIndex, 1);
        }
        
        return userIndex !== -1 || professorIndex !== -1;
    },

    // Adicionar novo aluno
    addAluno: function(user, alunoData) {
        user.id = this.getNextId('users');
        user.role = 'student';
        mockData.users.push(user);
        
        alunoData.id = user.id;
        alunoData.status = 'ativo';
        alunoData.dataMatricula = new Date().toISOString().split('T')[0];
        mockData.alunos.push(alunoData);
        
        return { user, alunoData };
    },

    // Atualizar aluno
    updateAluno: function(id, userData, alunoData) {
        const userIndex = mockData.users.findIndex(user => user.id === id);
        const alunoIndex = mockData.alunos.findIndex(aluno => aluno.id === id);
        
        if (userIndex !== -1) {
            mockData.users[userIndex] = { ...mockData.users[userIndex], ...userData };
        }
        
        if (alunoIndex !== -1) {
            mockData.alunos[alunoIndex] = { ...mockData.alunos[alunoIndex], ...alunoData };
        }
        
        return { user: mockData.users[userIndex], aluno: mockData.alunos[alunoIndex] };
    },

    // Remover aluno
    deleteAluno: function(id) {
        const userIndex = mockData.users.findIndex(user => user.id === id);
        const alunoIndex = mockData.alunos.findIndex(aluno => aluno.id === id);
        
        if (userIndex !== -1) {
            mockData.users.splice(userIndex, 1);
        }
        
        if (alunoIndex !== -1) {
            mockData.alunos.splice(alunoIndex, 1);
        }
        
        return userIndex !== -1 || alunoIndex !== -1;
    },

    // Lançar presença
    setPresenca: function(alunoId, turmaId, data, presente) {
        const existingIndex = mockData.presencas.findIndex(p => 
            p.alunoId === alunoId && p.turmaId === turmaId && p.data === data
        );
        
        if (existingIndex !== -1) {
            mockData.presencas[existingIndex].presente = presente;
            return mockData.presencas[existingIndex];
        } else {
            const novaPresenca = {
                id: this.getNextId('presencas'),
                alunoId,
                turmaId,
                data,
                presente
            };
            mockData.presencas.push(novaPresenca);
            return novaPresenca;
        }
    },

    // Atualizar notas
    updateNotas: function(alunoId, turmaId, notas) {
        const existingIndex = mockData.notas.findIndex(n => 
            n.alunoId === alunoId && n.turmaId === turmaId
        );
        
        const notasData = {
            alunoId,
            turmaId,
            ...notas,
            mediaFinal: ((notas.nota1 || 0) + (notas.nota2 || 0)) / 2
        };
        
        if (existingIndex !== -1) {
            mockData.notas[existingIndex] = { ...mockData.notas[existingIndex], ...notasData };
            return mockData.notas[existingIndex];
        } else {
            notasData.id = this.getNextId('notas');
            mockData.notas.push(notasData);
            return notasData;
        }
    }
};

// Expor dados e utilitários globalmente
window.mockData = mockData;
window.dataUtils = dataUtils;
