// Painel do Professor
const teacherPanel = {
    currentTurmaId: null,
    
    // Inicializar painel
    init: function() {
        this.setupEventListeners();
        this.loadMinhasTurmas(); // Carregar turmas por padrão
    },
    
    // Configurar event listeners
    setupEventListeners: function() {
        // Select de turmas para chamada
        const turmaSelectChamada = document.getElementById('turma-select-chamada');
        if (turmaSelectChamada) {
            turmaSelectChamada.addEventListener('change', (e) => {
                this.currentTurmaId = parseInt(e.target.value) || null;
                this.loadChamadaForTurma();
            });
        }
        
        // Select de turmas para notas
        const turmaSelectNotas = document.getElementById('turma-select-notas');
        if (turmaSelectNotas) {
            turmaSelectNotas.addEventListener('change', (e) => {
                this.currentTurmaId = parseInt(e.target.value) || null;
                this.loadNotasForTurma();
            });
        }
    },
    
    // === MINHAS TURMAS ===
    loadMinhasTurmas: function() {
        const container = document.getElementById('teacher-turmas-list');
        if (!container) return;
        
        const professorId = auth.currentUser.id;
        const turmas = dataUtils.getTurmasByProfessor(professorId);
        
        // Atualizar selects de turmas
        this.updateTurmaSelects(turmas);
        
        if (turmas.length === 0) {
            container.innerHTML = '<p class="text-secondary">Você não está alocado em nenhuma turma.</p>';
            return;
        }
        
        container.innerHTML = turmas.map(turma => {
            const alunos = dataUtils.getAlunosByTurma(turma.id);
            
            return `
                <div class="data-card">
                    <div class="card-header">
                        <div>
                            <h3 class="card-title">${turma.nome}</h3>
                            <p class="card-content">Código: ${turma.codigo}</p>
                        </div>
                        <div class="card-actions">
                            <button class="btn btn-small btn-secondary" onclick="teacherPanel.viewTurmaDetails(${turma.id})">
                                Ver Detalhes
                            </button>
                        </div>
                    </div>
                    <div class="card-content">
                        <p><strong>Descrição:</strong> ${turma.descricao}</p>
                        <p><strong>Período:</strong> ${app.utils.formatDate(turma.dataInicio)} - ${app.utils.formatDate(turma.dataFim)}</p>
                        <p><strong>Alunos:</strong> ${alunos.length} matriculado(s)</p>
                        <p><strong>Status:</strong> 
                            <span class="status-badge ${turma.ativa ? 'status-presente' : 'status-ausente'}">
                                ${turma.ativa ? 'Ativa' : 'Inativa'}
                            </span>
                        </p>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    updateTurmaSelects: function(turmas) {
        const selects = ['turma-select-chamada', 'turma-select-notas'];
        
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                // Manter opção padrão e adicionar turmas
                const defaultOption = select.querySelector('option[value=""]');
                select.innerHTML = '';
                if (defaultOption) {
                    select.appendChild(defaultOption);
                }
                
                turmas.forEach(turma => {
                    const option = document.createElement('option');
                    option.value = turma.id;
                    option.textContent = `${turma.nome} (${turma.codigo})`;
                    select.appendChild(option);
                });
            }
        });
    },
    
    viewTurmaDetails: function(turmaId) {
        const turma = dataUtils.getTurmaById(turmaId);
        const alunos = dataUtils.getAlunosByTurma(turmaId);
        
        if (!turma) return;
        
        const alunosList = alunos.map(aluno => {
            const alunoData = mockData.alunos.find(a => a.id === aluno.id);
            const notas = dataUtils.getNotasByAluno(aluno.id);
            const presencas = dataUtils.getPresencasByAluno(aluno.id);
            const totalPresencas = presencas.filter(p => p.presente).length;
            const totalAulas = presencas.length;
            
            return `
                <tr>
                    <td>${aluno.name}</td>
                    <td>${alunoData?.matricula || 'N/A'}</td>
                    <td>${totalPresencas}/${totalAulas}</td>
                    <td>${notas?.mediaFinal?.toFixed(2) || 'N/A'}</td>
                </tr>
            `;
        }).join('');
        
        const modalContent = `
            <div class="modal-form">
                <h3>Detalhes da Turma: ${turma.nome}</h3>
                
                <div class="info-grid" style="margin-bottom: 20px;">
                    <div class="info-item">
                        <div class="info-label">Código</div>
                        <div class="info-value">${turma.codigo}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Período</div>
                        <div class="info-value">${app.utils.formatDate(turma.dataInicio)} - ${app.utils.formatDate(turma.dataFim)}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Total de Alunos</div>
                        <div class="info-value">${alunos.length}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Status</div>
                        <div class="info-value">
                            <span class="status-badge ${turma.ativa ? 'status-presente' : 'status-ausente'}">
                                ${turma.ativa ? 'Ativa' : 'Inativa'}
                            </span>
                        </div>
                    </div>
                </div>
                
                <p><strong>Descrição:</strong> ${turma.descricao}</p>
                
                <h4 style="margin: 20px 0 10px 0;">Lista de Alunos</h4>
                <table class="table">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Matrícula</th>
                            <th>Presenças</th>
                            <th>Média</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${alunosList || '<tr><td colspan="4">Nenhum aluno matriculado</td></tr>'}
                    </tbody>
                </table>
                
                <button type="button" class="btn btn-secondary" onclick="app.closeModal()" style="margin-top: 20px; width: 100%;">
                    Fechar
                </button>
            </div>
        `;
        
        app.openModal(modalContent);
    },
    
    // === CHAMADA ===
    loadChamada: function() {
        const container = document.getElementById('chamada-list');
        if (!container) return;
        
        if (!this.currentTurmaId) {
            container.innerHTML = '<p class="text-secondary">Selecione uma turma para lançar a chamada.</p>';
            return;
        }
        
        this.loadChamadaForTurma();
    },
    
    loadChamadaForTurma: function() {
        const container = document.getElementById('chamada-list');
        if (!container || !this.currentTurmaId) return;
        
        const alunos = dataUtils.getAlunosByTurma(this.currentTurmaId);
        const hoje = new Date().toISOString().split('T')[0];
        
        if (alunos.length === 0) {
            container.innerHTML = '<p class="text-secondary">Nenhum aluno matriculado nesta turma.</p>';
            return;
        }
        
        const chamadaHeader = `
            <div class="section-header" style="margin-bottom: 20px;">
                <h3>Chamada do dia ${app.utils.formatDate(hoje)}</h3>
                <button class="btn btn-success" onclick="teacherPanel.salvarChamada()">
                    Salvar Chamada
                </button>
            </div>
        `;
        
        const alunosList = alunos.map(aluno => {
            const presencaHoje = mockData.presencas.find(p => 
                p.alunoId === aluno.id && 
                p.turmaId === this.currentTurmaId && 
                p.data === hoje
            );
            
            const presente = presencaHoje ? presencaHoje.presente : null;
            
            return `
                <div class="data-card">
                    <div class="card-header">
                        <div>
                            <h4 class="card-title">${aluno.name}</h4>
                            <p class="card-content">Matrícula: ${mockData.alunos.find(a => a.id === aluno.id)?.matricula || 'N/A'}</p>
                        </div>
                        <div class="attendance-controls">
                            <label>
                                <input type="radio" name="presenca-${aluno.id}" value="true" 
                                       ${presente === true ? 'checked' : ''}>
                                Presente
                            </label>
                            <label>
                                <input type="radio" name="presenca-${aluno.id}" value="false" 
                                       ${presente === false ? 'checked' : ''}>
                                Ausente
                            </label>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = chamadaHeader + alunosList;
    },
    
    salvarChamada: function() {
        if (!this.currentTurmaId) return;
        
        const alunos = dataUtils.getAlunosByTurma(this.currentTurmaId);
        const hoje = new Date().toISOString().split('T')[0];
        let salvos = 0;
        
        alunos.forEach(aluno => {
            const presencaRadio = document.querySelector(`input[name="presenca-${aluno.id}"]:checked`);
            if (presencaRadio) {
                const presente = presencaRadio.value === 'true';
                dataUtils.setPresenca(aluno.id, this.currentTurmaId, hoje, presente);
                salvos++;
            }
        });
        
        if (salvos > 0) {
            app.utils.showNotification(`Chamada salva para ${salvos} aluno(s)!`);
        } else {
            app.utils.showNotification('Nenhuma presença foi marcada.', 'error');
        }
    },
    
    // === NOTAS ===
    loadNotas: function() {
        const container = document.getElementById('notas-list');
        if (!container) return;
        
        if (!this.currentTurmaId) {
            container.innerHTML = '<p class="text-secondary">Selecione uma turma para gerenciar as notas.</p>';
            return;
        }
        
        this.loadNotasForTurma();
    },
    
    loadNotasForTurma: function() {
        const container = document.getElementById('notas-list');
        if (!container || !this.currentTurmaId) return;
        
        const alunos = dataUtils.getAlunosByTurma(this.currentTurmaId);
        
        if (alunos.length === 0) {
            container.innerHTML = '<p class="text-secondary">Nenhum aluno matriculado nesta turma.</p>';
            return;
        }
        
        const notasHeader = `
            <div class="section-header" style="margin-bottom: 20px;">
                <h3>Gerenciar Notas</h3>
                <button class="btn btn-success" onclick="teacherPanel.salvarNotas()">
                    Salvar Notas
                </button>
            </div>
        `;
        
        const alunosList = alunos.map(aluno => {
            const notas = dataUtils.getNotasByAluno(aluno.id);
            
            return `
                <div class="data-card">
                    <div class="card-header">
                        <div>
                            <h4 class="card-title">${aluno.name}</h4>
                            <p class="card-content">Matrícula: ${mockData.alunos.find(a => a.id === aluno.id)?.matricula || 'N/A'}</p>
                        </div>
                    </div>
                    <div class="card-content">
                        <div class="info-grid">
                            <div class="info-item">
                                <label class="info-label" for="nota1-${aluno.id}">Nota 1</label>
                                <input type="number" id="nota1-${aluno.id}" class="grade-input" 
                                       min="0" max="10" step="0.1" 
                                       value="${notas?.nota1 || ''}" 
                                       placeholder="0.0">
                            </div>
                            <div class="info-item">
                                <label class="info-label" for="nota2-${aluno.id}">Nota 2</label>
                                <input type="number" id="nota2-${aluno.id}" class="grade-input" 
                                       min="0" max="10" step="0.1" 
                                       value="${notas?.nota2 || ''}" 
                                       placeholder="0.0">
                            </div>
                            <div class="info-item">
                                <div class="info-label">Média Final</div>
                                <div class="info-value" id="media-${aluno.id}">
                                    ${notas?.mediaFinal ? notas.mediaFinal.toFixed(2) : '--'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = notasHeader + alunosList;
        
        // Adicionar event listeners para calcular média automaticamente
        alunos.forEach(aluno => {
            const nota1Input = document.getElementById(`nota1-${aluno.id}`);
            const nota2Input = document.getElementById(`nota2-${aluno.id}`);
            const mediaDisplay = document.getElementById(`media-${aluno.id}`);
            
            const calcularMedia = () => {
                const nota1 = parseFloat(nota1Input.value) || 0;
                const nota2 = parseFloat(nota2Input.value) || 0;
                const media = (nota1 + nota2) / 2;
                mediaDisplay.textContent = media.toFixed(2);
            };
            
            nota1Input.addEventListener('input', calcularMedia);
            nota2Input.addEventListener('input', calcularMedia);
        });
    },
    
    salvarNotas: function() {
        if (!this.currentTurmaId) return;
        
        const alunos = dataUtils.getAlunosByTurma(this.currentTurmaId);
        let salvos = 0;
        
        alunos.forEach(aluno => {
            const nota1Input = document.getElementById(`nota1-${aluno.id}`);
            const nota2Input = document.getElementById(`nota2-${aluno.id}`);
            
            if (nota1Input && nota2Input) {
                const nota1 = parseFloat(nota1Input.value);
                const nota2 = parseFloat(nota2Input.value);
                
                if (!isNaN(nota1) || !isNaN(nota2)) {
                    const notasData = {};
                    if (!isNaN(nota1)) notasData.nota1 = nota1;
                    if (!isNaN(nota2)) notasData.nota2 = nota2;
                    
                    dataUtils.updateNotas(aluno.id, this.currentTurmaId, notasData);
                    salvos++;
                }
            }
        });
        
        if (salvos > 0) {
            app.utils.showNotification(`Notas salvas para ${salvos} aluno(s)!`);
            this.loadNotasForTurma(); // Recarregar para mostrar médias atualizadas
        } else {
            app.utils.showNotification('Nenhuma nota foi inserida.', 'error');
        }
    }
};

// Expor teacherPanel globalmente
window.teacherPanel = teacherPanel;
