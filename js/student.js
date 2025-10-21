// Painel do Aluno
const studentPanel = {
    // Inicializar painel
    init: function() {
        this.loadMinhaTurma(); // Carregar informações da turma por padrão
    },
    
    // === MINHA TURMA ===
    loadMinhaTurma: function() {
        const container = document.getElementById('student-turma-info');
        if (!container) return;
        
        const alunoId = auth.currentUser.id;
        const turma = dataUtils.getTurmaByAluno(alunoId);
        const alunoData = mockData.alunos.find(a => a.id === alunoId);
        
        if (!turma) {
            container.innerHTML = `
                <div class="info-card">
                    <h3>Informações da Turma</h3>
                    <p class="text-secondary">Você não está matriculado em nenhuma turma.</p>
                </div>
            `;
            return;
        }
        
        const professor = dataUtils.getUserById(turma.professorId);
        const colegas = dataUtils.getAlunosByTurma(turma.id).filter(aluno => aluno.id !== alunoId);
        
        container.innerHTML = `
            <div class="info-card">
                <h3>Informações da Turma</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">Nome da Turma</div>
                        <div class="info-value">${turma.nome}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Código</div>
                        <div class="info-value">${turma.codigo}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Professor</div>
                        <div class="info-value">${professor ? professor.name : 'Não atribuído'}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Sua Matrícula</div>
                        <div class="info-value">${alunoData?.matricula || 'N/A'}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Data de Matrícula</div>
                        <div class="info-value">${alunoData?.dataMatricula ? app.utils.formatDate(alunoData.dataMatricula) : 'N/A'}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Status</div>
                        <div class="info-value">
                            <span class="status-badge ${alunoData?.status === 'ativo' ? 'status-presente' : 'status-ausente'}">
                                ${alunoData?.status || 'Indefinido'}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div style="margin-top: 20px;">
                    <h4 style="margin-bottom: 12px;">Descrição da Turma</h4>
                    <p>${turma.descricao}</p>
                </div>
                
                <div style="margin-top: 20px;">
                    <h4 style="margin-bottom: 12px;">Período do Curso</h4>
                    <p>${app.utils.formatDate(turma.dataInicio)} - ${app.utils.formatDate(turma.dataFim)}</p>
                </div>
                
                <div style="margin-top: 20px;">
                    <h4 style="margin-bottom: 12px;">Colegas de Turma (${colegas.length})</h4>
                    ${colegas.length > 0 ? 
                        `<ul style="list-style: none; padding: 0;">
                            ${colegas.map(colega => `
                                <li style="padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                                    ${colega.name}
                                </li>
                            `).join('')}
                        </ul>` : 
                        '<p class="text-secondary">Você é o único aluno matriculado nesta turma.</p>'
                    }
                </div>
            </div>
        `;
    },
    
    // === PRESENÇAS ===
    loadPresencas: function() {
        const container = document.getElementById('student-presencas-list');
        if (!container) return;
        
        const alunoId = auth.currentUser.id;
        const presencas = dataUtils.getPresencasByAluno(alunoId);
        
        if (presencas.length === 0) {
            container.innerHTML = `
                <div class="info-card">
                    <h3>Histórico de Presenças</h3>
                    <p class="text-secondary">Nenhuma presença registrada ainda.</p>
                </div>
            `;
            return;
        }
        
        // Calcular estatísticas
        const totalAulas = presencas.length;
        const totalPresencas = presencas.filter(p => p.presente).length;
        const totalFaltas = totalAulas - totalPresencas;
        const percentualPresenca = ((totalPresencas / totalAulas) * 100).toFixed(1);
        
        // Ordenar presenças por data (mais recente primeiro)
        const presencasOrdenadas = presencas.sort((a, b) => new Date(b.data) - new Date(a.data));
        
        const estatisticasHtml = `
            <div class="info-card">
                <h3>Estatísticas de Presença</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-label">Total de Aulas</div>
                        <div class="info-value">${totalAulas}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Presenças</div>
                        <div class="info-value" style="color: var(--accent-color);">${totalPresencas}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Faltas</div>
                        <div class="info-value" style="color: var(--error-color);">${totalFaltas}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Percentual de Presença</div>
                        <div class="info-value" style="color: ${percentualPresenca >= 75 ? 'var(--accent-color)' : 'var(--error-color)'};">
                            ${percentualPresenca}%
                        </div>
                    </div>
                </div>
                
                ${percentualPresenca < 75 ? 
                    '<div style="margin-top: 16px; padding: 12px; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; color: var(--error-color);">' +
                    '<strong>⚠️ Atenção:</strong> Seu percentual de presença está abaixo de 75%. Você pode estar em risco de reprovação por falta.' +
                    '</div>' : 
                    '<div style="margin-top: 16px; padding: 12px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 8px; color: var(--accent-color);">' +
                    '<strong>✅ Parabéns!</strong> Seu percentual de presença está adequado.' +
                    '</div>'
                }
            </div>
        `;
        
        const historicoHtml = `
            <div class="info-card">
                <h3>Histórico Detalhado</h3>
                <table class="table">
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${presencasOrdenadas.map(presenca => `
                            <tr>
                                <td>${app.utils.formatDate(presenca.data)}</td>
                                <td>
                                    <span class="status-badge ${presenca.presente ? 'status-presente' : 'status-ausente'}">
                                        ${presenca.presente ? 'Presente' : 'Ausente'}
                                    </span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        container.innerHTML = estatisticasHtml + historicoHtml;
    },
    
    // === MINHAS NOTAS ===
    loadMinhasNotas: function() {
        const container = document.getElementById('student-notas-info');
        if (!container) return;
        
        const alunoId = auth.currentUser.id;
        const notas = dataUtils.getNotasByAluno(alunoId);
        const turma = dataUtils.getTurmaByAluno(alunoId);
        
        if (!notas) {
            container.innerHTML = `
                <div class="info-card">
                    <h3>Minhas Notas</h3>
                    <p class="text-secondary">Nenhuma nota lançada ainda.</p>
                </div>
            `;
            return;
        }
        
        // Determinar status baseado na média
        let statusTexto = '';
        let statusCor = '';
        let statusClass = '';
        
        if (notas.mediaFinal >= 7) {
            statusTexto = 'Aprovado';
            statusCor = 'var(--accent-color)';
            statusClass = 'status-presente';
        } else if (notas.mediaFinal >= 5) {
            statusTexto = 'Recuperação';
            statusCor = '#F59E0B';
            statusClass = 'status-ausente';
        } else {
            statusTexto = 'Reprovado';
            statusCor = 'var(--error-color)';
            statusClass = 'status-ausente';
        }
        
        container.innerHTML = `
            <div class="info-card">
                <h3>Minhas Notas - ${turma ? turma.nome : 'Turma'}</h3>
                
                <div class="info-grid" style="margin-bottom: 24px;">
                    <div class="info-item">
                        <div class="info-label">Nota 1</div>
                        <div class="info-value" style="font-size: 1.5rem; font-weight: 600;">
                            ${notas.nota1 !== undefined ? notas.nota1.toFixed(1) : '--'}
                        </div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Nota 2</div>
                        <div class="info-value" style="font-size: 1.5rem; font-weight: 600;">
                            ${notas.nota2 !== undefined ? notas.nota2.toFixed(1) : '--'}
                        </div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Média Final</div>
                        <div class="info-value" style="font-size: 2rem; font-weight: 700; color: ${statusCor};">
                            ${notas.mediaFinal.toFixed(2)}
                        </div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Situação</div>
                        <div class="info-value">
                            <span class="status-badge ${statusClass}" style="font-size: 14px; padding: 6px 12px;">
                                ${statusTexto}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div style="background: var(--background-dark); padding: 16px; border-radius: 8px; border: 1px solid var(--border-color);">
                    <h4 style="margin-bottom: 12px;">Critérios de Avaliação</h4>
                    <ul style="margin: 0; padding-left: 20px; color: var(--text-secondary);">
                        <li>Média ≥ 7.0: <span style="color: var(--accent-color);">Aprovado</span></li>
                        <li>Média entre 5.0 e 6.9: <span style="color: #F59E0B;">Recuperação</span></li>
                        <li>Média < 5.0: <span style="color: var(--error-color);">Reprovado</span></li>
                    </ul>
                </div>
                
                ${notas.mediaFinal < 7 && notas.mediaFinal >= 5 ? 
                    '<div style="margin-top: 16px; padding: 12px; background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2); border-radius: 8px; color: #F59E0B;">' +
                    '<strong>📚 Recuperação:</strong> Você está em recuperação. Continue se esforçando para melhorar sua média!' +
                    '</div>' : 
                    notas.mediaFinal < 5 ?
                    '<div style="margin-top: 16px; padding: 12px; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px; color: var(--error-color);">' +
                    '<strong>⚠️ Atenção:</strong> Sua média está abaixo do mínimo necessário. Procure seu professor para orientações.' +
                    '</div>' :
                    '<div style="margin-top: 16px; padding: 12px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 8px; color: var(--accent-color);">' +
                    '<strong>🎉 Parabéns!</strong> Você está aprovado! Continue mantendo esse excelente desempenho.' +
                    '</div>'
                }
                
                <div style="margin-top: 20px;">
                    <h4 style="margin-bottom: 12px;">Progresso das Notas</h4>
                    <div style="display: flex; gap: 16px; align-items: center;">
                        <div style="flex: 1; background: var(--background-dark); height: 8px; border-radius: 4px; overflow: hidden;">
                            <div style="height: 100%; background: linear-gradient(90deg, var(--secondary-color), var(--accent-color)); width: ${(notas.mediaFinal / 10) * 100}%; transition: width 0.3s ease;"></div>
                        </div>
                        <span style="font-weight: 600; color: var(--text-primary);">${((notas.mediaFinal / 10) * 100).toFixed(0)}%</span>
                    </div>
                </div>
            </div>
        `;
    }
};

// Expor studentPanel globalmente
window.studentPanel = studentPanel;
