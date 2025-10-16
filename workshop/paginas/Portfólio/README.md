# 🚀 Portfólio Pessoal - Enzo

Um portfólio moderno e responsivo criado com HTML, CSS e JavaScript puro.

## ✨ Características

- **Design Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **Navegação Suave**: Scroll suave entre seções com indicadores ativos
- **Animações Interativas**: Efeitos visuais ao rolar a página
- **Formulário de Contato**: Sistema de notificações integrado
- **Menu Mobile**: Hamburger menu para dispositivos móveis
- **Otimizado para Performance**: Código limpo e otimizado

## 📁 Estrutura de Arquivos

```
Portfólio/
├── index.html          # Página principal
├── style.css           # Estilos CSS
├── script.js           # Funcionalidades JavaScript
├── assets/             # Recursos do projeto
│   ├── images/         # Imagens do portfólio
│   └── icons/          # Ícones personalizados
└── README.md           # Este arquivo
```

## 🎨 Seções do Portfólio

1. **Home/Início**: Apresentação inicial com links sociais
2. **Sobre**: Informações pessoais e estatísticas
3. **Habilidades**: Tecnologias organizadas por categorias
4. **Projetos**: Showcase dos principais projetos
5. **Contato**: Formulário funcional de contato

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica moderna
- **CSS3**: Variáveis CSS, Flexbox, Grid, Animações
- **JavaScript**: ES6+, Intersection Observer, Form Handling
- **Font Awesome**: Ícones profissionais
- **Google Fonts**: Tipografia moderna

## 🚀 Como Usar

1. **Personalização**:
   - Edite as informações pessoais no `index.html`
   - Adicione suas próprias imagens na pasta `assets/images/`
   - Atualize links sociais e informações de contato
   - Personalize cores e estilos no `style.css`

2. **Executar**:
   - Abra o arquivo `index.html` no navegador
   - Ou use um servidor local para desenvolvimento

3. **Deploy**:
   - Faça upload dos arquivos para seu servidor web
   - Configure domínio personalizado se necessário

## ⚙️ Funcionalidades JavaScript

- **Navegação Mobile**: Menu hambúrguer responsivo
- **Scroll Effects**: Navbar transparente e indicadores ativos  
- **Animações**: Intersection Observer para elementos
- **Formulário**: Validação e sistema de notificações
- **Efeitos Visuais**: Typing effect, hover animations, parallax

## 🎯 Customização

### Cores e Tema
As cores principais estão definidas como variáveis CSS no início do `style.css`:

```css
:root {
    --primary-color: #2563eb;
    --primary-light: #3b82f6;
    --accent-color: #f59e0b;
    /* ... outras variáveis */
}
```

### Adicionando Projetos
Para adicionar novos projetos, duplicate a estrutura HTML no `index.html`:

```html
<div class="project-card">
    <div class="project-image">
        <i class="fas fa-your-icon"></i>
    </div>
    <div class="project-content">
        <h3>Seu Projeto</h3>
        <p>Descrição do projeto...</p>
        <div class="project-tech">
            <span>Tecnologia 1</span>
            <span>Tecnologia 2</span>
        </div>
        <div class="project-links">
            <a href="#" target="_blank"><i class="fas fa-external-link-alt"></i></a>
            <a href="#" target="_blank"><i class="fab fa-github"></i></a>
        </div>
    </div>
</div>
```

### Integrando Backend
Para tornar o formulário de contato funcional:

1. Substitua a simulação no `script.js` por uma requisição real
2. Configure um servidor backend (Node.js, PHP, Python, etc.)
3. Implemente validação server-side
4. Configure envio de emails

## 📱 Responsividade

O portfólio é totalmente responsivo com breakpoints:
- **Desktop**: 1200px+
- **Tablet**: 768px - 1199px  
- **Mobile**: até 767px
- **Small Mobile**: até 480px

## 🔧 Melhorias Futuras

- [ ] Modo escuro/claro
- [ ] Múltiplos idiomas
- [ ] Blog integrado
- [ ] Animações mais avançadas
- [ ] PWA (Progressive Web App)
- [ ] Sistema de CMS

## 📞 Suporte

Se você tiver dúvidas ou sugestões, entre em contato:
- Email: contato@exemplo.com
- LinkedIn: seu-perfil-linkedin
- GitHub: seu-usuario-github

---

**Desenvolvido com ❤️ por Enzo**

*Última atualização: Outubro 2024*