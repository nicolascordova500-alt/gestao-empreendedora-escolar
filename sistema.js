
/* ==========================================
   GESTÃO EMPREENDEDORA ESCOLAR
   Sistema de gerenciamento de projetos
   Banco de dados: IndexedDB
========================================== */

let banco;
let projetos = [];

/* ==========================================
   1. ABERTURA DO BANCO DE DADOS
========================================== */

// Versão 2: mantém os projetos existentes
// e prepara o armazenamento financeiro.

const request = indexedDB.open(
    "GestaoEmpreendedorismo",
    2
);

request.onupgradeneeded = function(event) {

    banco = event.target.result;

    // Tabela de projetos
    if (!banco.objectStoreNames.contains("projetos")) {

        banco.createObjectStore("projetos", {
            keyPath: "id",
            autoIncrement: true
        });

    }

    // Tabela preparada para receitas e despesas
    if (!banco.objectStoreNames.contains("movimentacoes")) {

        banco.createObjectStore("movimentacoes", {
            keyPath: "id",
            autoIncrement: true
        });

    }

};

request.onsuccess = function(event) {

    banco = event.target.result;

    // Fecha a conexão caso outra aba atualize o banco.
    banco.onversionchange = function() {
        banco.close();
        alert("O banco foi atualizado. Recarregue a página.");
    };

    carregarProjetos();

};

request.onerror = function() {

    console.error("Erro ao abrir o banco:", request.error);

    alert(
        "Não foi possível abrir o banco de dados. " +
        "Verifique se o navegador permite armazenamento local."
    );

};

request.onblocked = function() {

    alert(
        "Feche outras abas deste sistema para atualizar o banco de dados."
    );

};


/* ==========================================
   2. VERIFICAR BANCO DE DADOS
========================================== */

function bancoDisponivel() {

    if (!banco) {

        alert("O banco de dados ainda não está disponível.");

        return false;

    }

    return true;

}


/* ==========================================
   3. CADASTRAR PROJETO
========================================== */

function cadastrarProjeto() {

    if (!bancoDisponivel()) {
        return;
    }

    const campoTurma =
        document.getElementById("turma");

    const campoProjeto =
        document.getElementById("projeto");

    const campoResponsavel =
        document.getElementById("responsavel");

    if (!campoTurma || !campoProjeto || !campoResponsavel) {

        alert("Não foi possível localizar os campos do cadastro.");

        return;

    }

    const turma = campoTurma.value.trim();

    const nomeProjeto = campoProjeto.value.trim();

    const responsavel = campoResponsavel.value.trim();

    if (turma === "" || nomeProjeto === "") {

        alert("Preencha a turma e o nome do projeto.");

        return;

    }

    const novoProjeto = {

        turma: turma,

        projeto: nomeProjeto,

        responsavel: responsavel,

        dataCadastro: new Date().toLocaleDateString("pt-BR")

    };

    let transacao;

    try {

        transacao = banco.transaction(
            ["projetos"],
            "readwrite"
        );

        const tabela =
            transacao.objectStore("projetos");

        tabela.add(novoProjeto);

        transacao.oncomplete = function() {

            alert("Projeto cadastrado com sucesso!");

            campoTurma.value = "";
            campoProjeto.value = "";
            campoResponsavel.value = "";

            carregarProjetos();

        };

        transacao.onerror = function() {

            console.error(
                "Erro ao cadastrar:",
                transacao.error
            );

            alert("Não foi possível salvar o projeto.");

        };

    } catch (erro) {

        console.error("Erro:", erro);

        alert("Ocorreu um erro ao cadastrar o projeto.");

    }

}


/* ==========================================
   4. CARREGAR PROJETOS
========================================== */

function carregarProjetos() {

    if (!bancoDisponivel()) {
        return;
    }

    try {

        const transacao =
            banco.transaction(
                ["projetos"],
                "readonly"
            );

        const tabela =
            transacao.objectStore("projetos");

        const consulta =
            tabela.getAll();

        consulta.onsuccess = function() {

            projetos = consulta.result || [];

            mostrarProjetos();

        };

        consulta.onerror = function() {

            console.error(
                "Erro ao carregar projetos:",
                consulta.error
            );

            alert("Não foi possível carregar os projetos.");

        };

    } catch (erro) {

        console.error("Erro ao carregar:", erro);

        alert("Ocorreu um erro ao consultar os projetos.");

    }

}


/* ==========================================
   5. MOSTRAR PROJETOS NA TELA
========================================== */

function mostrarProjetos() {

    const lista =
        document.getElementById("listaProjetos");

    if (!lista) {

        console.error(
            "Elemento listaProjetos não encontrado no HTML."
        );

        return;

    }

    lista.innerHTML = "";

    if (projetos.length === 0) {

        lista.textContent =
            "Nenhum projeto cadastrado.";

        return;

    }

    projetos.forEach(function(projeto) {

        const div =
            document.createElement("div");

        div.className = "projeto";

        const titulo =
            document.createElement("h3");

        titulo.textContent = projeto.projeto;

        const paragrafoTurma =
            document.createElement("p");

        paragrafoTurma.textContent =
            "Turma: " + projeto.turma;

        const paragrafoResponsavel =
            document.createElement("p");

        paragrafoResponsavel.textContent =
            "Responsável: " +
            (projeto.responsavel || "Não informado");

        const paragrafoData =
            document.createElement("p");

        paragrafoData.textContent =
            "Data: " + projeto.dataCadastro;

        const botaoExcluir =
            document.createElement("button");

        botaoExcluir.type = "button";

        botaoExcluir.className = "excluir";

        botaoExcluir.textContent = "Excluir projeto";

        botaoExcluir.addEventListener("click", function() {

            excluirProjeto(projeto.id);

        });

        div.appendChild(titulo);

        div.appendChild(paragrafoTurma);

        div.appendChild(paragrafoResponsavel);

        div.appendChild(paragrafoData);

        div.appendChild(botaoExcluir);

        lista.appendChild(div);

    });

}


/* ==========================================
   6. EXCLUIR PROJETO
========================================== */

function excluirProjeto(id) {

    if (!bancoDisponivel()) {
        return;
    }

    const confirmar = confirm(
        "Deseja realmente excluir este projeto?"
    );

    if (!confirmar) {
        return;
    }

    try {

        const transacao =
            banco.transaction(
                ["projetos"],
                "readwrite"
            );

        const tabela =
            transacao.objectStore("projetos");

        tabela.delete(id);

        transacao.oncomplete = function() {

            alert("Projeto excluído com sucesso!");

            carregarProjetos();

        };

        transacao.onerror = function() {

            console.error(
                "Erro ao excluir:",
                transacao.error
            );

            alert("Não foi possível excluir o projeto.");

        };

    } catch (erro) {

        console.error("Erro:", erro);

        alert("Ocorreu um erro ao excluir o projeto.");

    }

}


/* ==========================================
   7. PREPARAÇÃO PARA O MÓDULO FINANCEIRO
========================================== */

// A tabela movimentacoes já foi criada no banco.
// Nesta etapa, ainda não existem formulários
// para registrar receitas ou despesas.

function verificarModuloFinanceiro() {

    if (!bancoDisponivel()) {
        return false;
    }

    return banco.objectStoreNames.contains(
        "movimentacoes"
    );

}
