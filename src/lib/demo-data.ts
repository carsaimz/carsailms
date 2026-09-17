// Carsai LMS — Dados de demonstração (usados quando o Supabase não está configurado)
import type { Profile, Course, Lesson, Category, Enrollment, Payment, Post, Ticket, Review, Coupon, Notification, Message, Conversation, Certificate, ActivityLog, Quiz, QuizQuestion, QuizAttempt, LessonProgress, Comment, Invoice, TicketReply, Assignment } from './types'

const now = new Date()
const iso = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86400000).toISOString()
const month = (m: number) => { const d = new Date(now.getFullYear(), now.getMonth() - m, 15); return d.toISOString() }

export const DEMO_USERS: Profile[] = [
  { id: 'u-admin', full_name: 'Carimo Saide', email: 'admin@carsai.co.mz', phone: '+258 84 000 0000', role: 'admin', bio: 'Fundador da Carsai Mozambique', status: 'active', created_at: iso(400) },
  { id: 'u-inst1', full_name: 'Amina Castigo', email: 'amina@carsai.co.mz', role: 'instructor', bio: 'Especialista em Marketing Digital com 8 anos de experiência.', status: 'active', created_at: iso(300) },
  { id: 'u-inst2', full_name: 'João Mabjaia', email: 'joao@carsai.co.mz', role: 'instructor', bio: 'Desenvolvedor Full-Stack e formador de programadores.', status: 'active', created_at: iso(280) },
  { id: 'u-stud1', full_name: 'Ernesto Nhaca', email: 'estudante@carsai.co.mz', role: 'student', status: 'active', created_at: iso(120) },
  { id: 'u-stud2', full_name: 'Fátima Ubisse', email: 'fatima@exemplo.co.mz', role: 'student', status: 'active', created_at: iso(90) },
  { id: 'u-stud3', full_name: 'Paulo Chissano', email: 'paulo@exemplo.co.mz', role: 'student', status: 'active', created_at: iso(60) },
]

export const DEMO_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Programação', slug: 'programacao', description: 'Desenvolvimento de software e web', icon: 'Code2', status: 1, created_at: iso(300) },
  { id: 'c2', name: 'Marketing Digital', slug: 'marketing-digital', description: 'Vendas, redes sociais e tráfego pago', icon: 'Megaphone', status: 1, created_at: iso(300) },
  { id: 'c3', name: 'Negócios', slug: 'negocios', description: 'Empreendedorismo e gestão', icon: 'Briefcase', status: 1, created_at: iso(300) },
  { id: 'c4', name: 'Design', slug: 'design', description: 'Design gráfico e UI/UX', icon: 'Palette', status: 1, created_at: iso(300) },
  { id: 'c5', name: 'Informática', slug: 'informatica', description: 'Informática básica e produtividade', icon: 'Monitor', status: 1, created_at: iso(300) },
]

const thumb = (n: number) => null // thumbnails via gradiente CSS no preview

export const DEMO_COURSES: Course[] = [
  { id: 'crs1', instructor_id: 'u-inst2', category_id: 'c1', title: 'JavaScript do Zero ao Avançado', slug: 'javascript-do-zero', description: '<p>Aprenda JavaScript moderno de forma prática: variáveis, funções, DOM, ES6+, programação assíncrona e projetos reais. Este curso foi desenhado para quem nunca programou e quer entrar no mercado de trabalho.</p>', short_description: 'Aprende JavaScript moderno com projetos reais', thumbnail_base64: thumb(1), price: 2500, discount_price: 1500, currency: 'MZN', level: 'beginner', language: 'Português', duration: 24, is_featured: true, is_free: false, status: 'published', created_at: iso(200) },
  { id: 'crs2', instructor_id: 'u-inst1', category_id: 'c2', title: 'Marketing Digital para Negócios Moçambicanos', slug: 'marketing-digital-mocambique', description: '<p>Domine o marketing digital aplicado à realidade moçambicana: Facebook e Instagram Ads, WhatsApp Business, estratégias de conteúdo e funil de vendas para pequenos negócios.</p>', short_description: 'Estratégias práticas de vendas online', thumbnail_base64: thumb(2), price: 3000, discount_price: null, currency: 'MZN', level: 'intermediate', language: 'Português', duration: 18, is_featured: true, is_free: false, status: 'published', created_at: iso(180) },
  { id: 'crs3', instructor_id: 'u-inst2', category_id: 'c1', title: 'Introdução à Programação (Grátis)', slug: 'introducao-programacao', description: '<p>Curso introdutório gratuito de programação: lógica, algoritmos e o seu primeiro programa. Ideal para começar a jornada tecnológica.</p>', short_description: 'Curso gratuito de lógica de programação', thumbnail_base64: thumb(3), price: 0, discount_price: null, currency: 'MZN', level: 'beginner', language: 'Português', duration: 8, is_featured: false, is_free: true, status: 'published', created_at: iso(150) },
  { id: 'crs4', instructor_id: 'u-inst1', category_id: 'c3', title: 'Empreendedorismo e Finanças para Startups', slug: 'empreendedorismo-financas', description: '<p>Do plano de negócios à gestão financeira: aprenda a estruturar, validar e financiar o seu negócio em Moçambique.</p>', short_description: 'Crie e gerencie o seu negócio com confiança', thumbnail_base64: thumb(4), price: 4000, discount_price: 2999, currency: 'MZN', level: 'advanced', language: 'Português', duration: 30, is_featured: false, is_free: false, status: 'published', created_at: iso(100) },
  { id: 'crs5', instructor_id: 'u-inst2', category_id: 'c5', title: 'Informática Básica e Produtividade', slug: 'informatica-basica', description: '<p>Word, Excel, PowerPoint, e-mail e segurança digital. Fundamentos essenciais para o mercado de trabalho actual.</p>', short_description: 'Fundamentos de informática para o trabalho', thumbnail_base64: thumb(5), price: 1200, discount_price: null, currency: 'MZN', level: 'beginner', language: 'Português', duration: 12, is_featured: false, is_free: false, status: 'published', created_at: iso(80) },
  { id: 'crs6', instructor_id: 'u-inst1', category_id: 'c4', title: 'Design Gráfico com Canva Pro', slug: 'design-canva', description: '<p>Crie artes profissionais para redes sociais, cartazes e marcas usando o Canva. Inclui modelos e identidade visual.</p>', short_description: 'Artes profissionais sem complicação', thumbnail_base64: thumb(6), price: 1800, discount_price: null, currency: 'MZN', level: 'beginner', language: 'Português', duration: 10, is_featured: true, is_free: false, status: 'draft', created_at: iso(20) },
]

const lesson = (id: string, course_id: string, title: string, type: Lesson['lesson_type'], order: number, extra: Partial<Lesson> = {}): Lesson => ({
  id, course_id, title, lesson_type: type, sort_order: order, is_free: order === 1, duration: 15, status: 1, created_at: iso(150), ...extra,
})

export const DEMO_LESSONS: Lesson[] = [
  lesson('l1', 'crs1', 'Boas-vindas e configuração do ambiente', 'video', 1, { video_url: 'https://www.youtube.com/embed/Ke90Tje7VS0', description: 'Instalação do VS Code e Node.js' }),
  lesson('l2', 'crs1', 'Variáveis e tipos de dados', 'video', 2, { video_url: 'https://www.youtube.com/embed/Ke90Tje7VS0' }),
  lesson('l3', 'crs1', 'Funções e escopo', 'text', 3, { content: '<h2>Funções em JavaScript</h2><p>As funções são blocos de código reutilizáveis. Nesta aula aprendemos <strong>function declaration</strong>, <em>arrow functions</em> e o conceito de escopo léxico.</p><ul><li>Declaração e expressão</li><li>Parâmetros e retorno</li><li>Arrow functions</li></ul>' }),
  lesson('l4', 'crs1', 'Quiz: Fundamentos', 'quiz', 4, { quiz_id: 'q1' }),
  lesson('l5', 'crs1', 'Material de apoio (PDF)', 'pdf', 5, { pdf_base64: null, description: 'Guia rápido de sintaxe' }),
  lesson('l6', 'crs2', 'O que é marketing digital?', 'video', 1, { video_url: 'https://www.youtube.com/embed/nU-IIXBWlS4' }),
  lesson('l7', 'crs2', 'Facebook e Instagram Ads', 'video', 2, { video_url: 'https://www.youtube.com/embed/nU-IIXBWlS4' }),
  lesson('l8', 'crs2', 'WhatsApp Business para vendas', 'text', 3, { content: '<h2>WhatsApp Business</h2><p>Como configurar catálogo, respostas automáticas e etiquetas para organizar clientes e fechar mais vendas.</p>' }),
  lesson('l9', 'crs2', 'Quiz: Estratégias de tráfego', 'quiz', 4, { quiz_id: 'q2' }),
  lesson('l10', 'crs3', 'Lógica de programação', 'text', 1, { content: '<h2>Lógica</h2><p>Sequências, condições e repetições: a base de todas as linguagens de programação.</p>' }),
  lesson('l11', 'crs3', 'O primeiro programa', 'video', 2, { video_url: 'https://www.youtube.com/embed/Ke90Tje7VS0' }),
  lesson('l12', 'crs4', 'Plano de negócios', 'text', 1, { content: '<h2>Plano de Negócios</h2><p>Estrutura do modelo de negócio, análise de mercado e projeções financeiras.</p>' }),
  lesson('l13', 'crs5', 'Word essencial', 'video', 1, { video_url: 'https://www.youtube.com/embed/56qQ8p4d4mU' }),
  lesson('l14', 'crs5', 'Excel para o dia-a-dia', 'video', 2, { video_url: 'https://www.youtube.com/embed/56qQ8p4d4mU' }),
]

export const DEMO_QUIZZES: Quiz[] = [
  { id: 'q1', lesson_id: 'l4', course_id: 'crs1', title: 'Fundamentos de JavaScript', passing_score: 70, time_limit: 10, created_at: iso(150) },
  { id: 'q2', lesson_id: 'l9', course_id: 'crs2', title: 'Estratégias de tráfego', passing_score: 60, time_limit: 15, created_at: iso(150) },
]

export const DEMO_QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 'qq1', quiz_id: 'q1', question_type: 'multiple_choice', question_text: 'Qual palavra-chave cria uma variável que não pode ser reatribuída?', options: [{ id: 'a', text: 'let' }, { id: 'b', text: 'const' }, { id: 'c', text: 'var' }], correct_answer: 'b', points: 10, sort_order: 1 },
  { id: 'qq2', quiz_id: 'q1', question_type: 'multiple_choice', question_text: 'O que é uma arrow function?', options: [{ id: 'a', text: 'Uma função curta escrita com => ' }, { id: 'b', text: 'Um tipo de loop' }, { id: 'c', text: 'Uma variável global' }], correct_answer: 'a', points: 10, sort_order: 2 },
  { id: 'qq3', quiz_id: 'q1', question_type: 'short_answer', question_text: 'Escreva o nome do método que converte texto JSON em objeto JavaScript.', options: null, correct_answer: 'json.parse', points: 10, sort_order: 3 },
  { id: 'qq4', quiz_id: 'q2', question_type: 'multiple_choice', question_text: 'Qual plataforma é mais usada para anúncios em Moçambique?', options: [{ id: 'a', text: 'Facebook/Instagram' }, { id: 'b', text: 'TikTok' }, { id: 'c', text: 'LinkedIn' }], correct_answer: 'a', points: 10, sort_order: 1 },
  { id: 'qq5', quiz_id: 'q2', question_type: 'short_answer', question_text: 'Qual ferramenta da Meta permite gerir campanhas de anúncios? (uma palavra)', options: null, correct_answer: 'gestor de anuncios', points: 10, sort_order: 2 },
]

export const DEMO_ENROLLMENTS: Enrollment[] = [
  { id: 'e1', course_id: 'crs1', student_id: 'u-stud1', progress: 60, is_completed: false, status: 'active', created_at: iso(30), completed_at: null },
  { id: 'e2', course_id: 'crs3', student_id: 'u-stud1', progress: 100, is_completed: true, status: 'completed', created_at: iso(60), completed_at: iso(20) },
  { id: 'e3', course_id: 'crs2', student_id: 'u-stud2', progress: 40, is_completed: false, status: 'active', created_at: iso(25), completed_at: null },
  { id: 'e4', course_id: 'crs1', student_id: 'u-stud2', progress: 20, is_completed: false, status: 'active', created_at: iso(15), completed_at: null },
  { id: 'e5', course_id: 'crs4', student_id: 'u-stud3', progress: 80, is_completed: false, status: 'active', created_at: iso(10), completed_at: null },
  { id: 'e6', course_id: 'crs5', student_id: 'u-stud3', progress: 100, is_completed: true, status: 'completed', created_at: iso(40), completed_at: iso(5) },
  { id: 'e7', course_id: 'crs2', student_id: 'u-stud1', progress: 10, is_completed: false, status: 'active', created_at: iso(3), completed_at: null },
]

export const DEMO_LESSON_PROGRESS: LessonProgress[] = [
  { id: 'lp1', enrollment_id: 'e1', lesson_id: 'l1', user_id: 'u-stud1', course_id: 'crs1', is_completed: true, completed_at: iso(30) },
  { id: 'lp2', enrollment_id: 'e1', lesson_id: 'l2', user_id: 'u-stud1', course_id: 'crs1', is_completed: true, completed_at: iso(29) },
  { id: 'lp3', enrollment_id: 'e1', lesson_id: 'l3', user_id: 'u-stud1', course_id: 'crs1', is_completed: true, completed_at: iso(28) },
  { id: 'lp4', enrollment_id: 'e2', lesson_id: 'l10', user_id: 'u-stud1', course_id: 'crs3', is_completed: true, completed_at: iso(40) },
  { id: 'lp5', enrollment_id: 'e2', lesson_id: 'l11', user_id: 'u-stud1', course_id: 'crs3', is_completed: true, completed_at: iso(20) },
]

export const DEMO_PAYMENTS: Payment[] = [
  { id: 'p1', user_id: 'u-stud1', course_id: 'crs1', method: 'M-Pesa', reference: 'MP240915.1432.A12345', amount: 1500, currency: 'MZN', status: 'approved', created_at: iso(30) },
  { id: 'p2', user_id: 'u-stud2', course_id: 'crs1', method: 'e-Mola', reference: 'EM88123', amount: 1500, currency: 'MZN', status: 'pending', created_at: iso(1) },
  { id: 'p3', user_id: 'u-stud3', course_id: 'crs4', method: 'M-Kesh', reference: 'MK55210', amount: 2999, currency: 'MZN', status: 'approved', created_at: iso(10) },
  { id: 'p4', user_id: 'u-stud1', course_id: 'crs2', method: 'M-Pesa', reference: 'MP90342', amount: 3000, currency: 'MZN', status: 'pending', created_at: iso(0.2) },
]

export const DEMO_COUPONS: Coupon[] = [
  { id: 'cp1', code: 'CARSAI10', discount_percent: 10, max_uses: 100, uses: 12, valid_until: null, status: 1, created_at: iso(90) },
  { id: 'cp2', code: 'BEMVINDO50', discount_percent: 50, max_uses: 50, uses: 50, valid_until: iso(5), status: 0, created_at: iso(120) },
]

export const DEMO_CERTIFICATES: Certificate[] = [
  { id: 'ct1', user_id: 'u-stud1', course_id: 'crs3', serial: 'CARS-CRS3-2025-0001', issued_at: iso(20) },
  { id: 'ct2', user_id: 'u-stud3', course_id: 'crs5', serial: 'CARS-CRS5-2025-0002', issued_at: iso(5) },
]

export const DEMO_REVIEWS: Review[] = [
  { id: 'r1', course_id: 'crs1', user_id: 'u-stud1', rating: 5, comment: 'Excelente curso! Aprendi muito e o formador explica muito bem.', created_at: iso(25) },
  { id: 'r2', course_id: 'crs1', user_id: 'u-stud2', rating: 4, comment: 'Conteúdo bom, gostaria de mais exercícios práticos.', created_at: iso(10) },
  { id: 'r3', course_id: 'crs2', user_id: 'u-stud2', rating: 5, comment: 'Já estou a aplicar no meu negócio, as vendas aumentaram!', created_at: iso(8) },
  { id: 'r4', course_id: 'crs3', user_id: 'u-stud1', rating: 5, comment: 'Ótima introdução, recomendo para iniciantes.', created_at: iso(18) },
]

export const DEMO_POSTS: Post[] = [
  { id: 'po1', author_id: 'u-admin', title: 'Bem-vindo ao Carsai LMS 2.0', slug: 'bem-vindo-carsai-lms-2', excerpt: 'A nova plataforma de formação da Carsai Mozambique está no ar.', content: '<h2>Uma nova era para a formação online</h2><p>Estamos muito felizes em anunciar o lançamento do <strong>Carsai LMS 2.0</strong> — uma plataforma moderna, rápida e acessível do seu telemóvel ou computador.</p><p>Com cursos em programação, marketing, negócios e mais, o nosso objetivo é capacitar milhares de moçambicanos com competências digitais.</p>', cover_base64: null, status: 'published', created_at: iso(15), author_name: 'Carimo Saide' },
  { id: 'po2', author_id: 'u-admin', title: '5 formas de pagar os seus cursos', slug: 'formas-de-pagamento', excerpt: 'M-Pesa, e-Mola, M-Kesh, PayPal e transferência bancária.', content: '<h2>Pague como preferir</h2><p>Agora aceitamos M-Pesa, e-Mola, M-Kesh, PayPal e transferência bancária. Após o pagamento, envie o comprovativo e a sua inscrição será aprovada em poucos minutos.</p>', cover_base64: null, status: 'published', created_at: iso(7), author_name: 'Carimo Saide' },
  { id: 'po3', author_id: 'u-inst1', title: 'Como começar a vender online em Moçambique', slug: 'vender-online-mocambique', excerpt: 'Guia prático para pequenos negócios.', content: '<h2>Guia prático</h2><p>Vender online em Moçambique está mais acessível do que nunca. Neste artigo mostramos os primeiros passos: escolher produtos, criar catálogo no WhatsApp Business e divulgar nas redes sociais.</p>', cover_base64: null, status: 'published', created_at: iso(3), author_name: 'Amina Castigo' },
]

export const DEMO_COMMENTS: Comment[] = [
  { id: 'cm1', post_id: 'po1', user_id: 'u-stud1', body: 'Parabéns pela plataforma! Está muito bonita.', created_at: iso(14) },
  { id: 'cm2', post_id: 'po2', user_id: 'u-stud2', body: 'Paguei por M-Pesa e foi aprovado no mesmo dia. Obrigado!', created_at: iso(6) },
]

export const DEMO_NOTIFICATIONS: Notification[] = [
  { id: 'n1', user_id: 'u-stud1', title: 'Bem-vindo ao Carsai LMS!', message: 'Explore os cursos disponíveis e comece a aprender hoje.', link: '#/courses', type: 'info', read_at: null, created_at: iso(30) },
  { id: 'n2', user_id: 'u-stud1', title: 'Pagamento aprovado', message: 'O seu pagamento do curso JavaScript do Zero foi aprovado.', link: '#/student/payments', type: 'success', read_at: null, created_at: iso(29) },
  { id: 'n3', user_id: 'u-inst2', title: 'Nova inscrição no seu curso', message: 'Ernesto Nhaca inscreveu-se em JavaScript do Zero ao Avançado.', link: '#/instructor', type: 'info', read_at: null, created_at: iso(28) },
  { id: 'n4', user_id: null, title: 'Manutenção programada', message: 'No domingo das 02:00 às 04:00 a plataforma estará em manutenção.', link: null, type: 'warning', read_at: null, created_at: iso(2) },
]

export const DEMO_CONVERSATIONS: Conversation[] = [
  { id: 'conv1', participant1: 'u-stud1', participant2: 'u-inst2', updated_at: iso(0.1) },
  { id: 'conv2', participant1: 'u-stud2', participant2: 'u-inst2', updated_at: iso(1) },
  { id: 'conv3', participant1: 'u-stud1', participant2: 'u-admin', updated_at: iso(2) },
]

export const DEMO_MESSAGES: Message[] = [
  { id: 'm1', conversation_id: 'conv1', sender_id: 'u-stud1', body: 'Boa tarde, professor! Tenho uma dúvida na aula 3 sobre arrow functions.', read_at: iso(0.2), created_at: iso(0.3) },
  { id: 'm2', conversation_id: 'conv1', sender_id: 'u-inst2', body: 'Boa tarde, Ernesto! Claro, as arrow functions têm uma diferença importante no "this". Vou explicar amanhã na aula ao vivo.', read_at: iso(0.1), created_at: iso(0.15) },
  { id: 'm3', conversation_id: 'conv1', sender_id: 'u-stud1', body: 'Perfeito, obrigado!', read_at: null, created_at: iso(0.1) },
  { id: 'm4', conversation_id: 'conv3', sender_id: 'u-stud1', body: 'Prezados, precisam de algum documento meu para o certificado?', read_at: iso(1.9), created_at: iso(2) },
  { id: 'm5', conversation_id: 'conv3', sender_id: 'u-admin', body: 'Olá Ernesto! Não, o certificado é emitido automaticamente após concluir o curso.', read_at: null, created_at: iso(1.95) },
]

export const DEMO_TICKETS: Ticket[] = [
  { id: 't1', user_id: 'u-stud2', subject: 'Não consigo aceder à aula 2', category: 'Técnico', priority: 'high', status: 'open', created_at: iso(1) },
  { id: 't2', user_id: 'u-stud1', subject: 'Pedido de desconto para grupo', category: 'Comercial', priority: 'medium', status: 'answered', created_at: iso(4) },
  { id: 't3', user_id: 'u-stud3', subject: 'Certificado com nome errado', category: 'Certificados', priority: 'high', status: 'open', created_at: iso(0.5) },
]

export const DEMO_TICKET_REPLIES: TicketReply[] = [
  { id: 'tr1', ticket_id: 't2', user_id: 'u-admin', body: 'Olá! Temos desconto de 20% para grupos a partir de 5 pessoas. Envie-nos a lista de participantes.', is_admin: true, created_at: iso(3.5) },
]

export const DEMO_LOGS: ActivityLog[] = [
  { id: 'al1', user_id: 'u-admin', user_name: 'Carimo Saide', action: 'login', details: 'Sessão iniciada', created_at: iso(0.1) },
  { id: 'al2', user_id: 'u-admin', user_name: 'Carimo Saide', action: 'payment.approved', details: 'Pagamento p3 aprovado (2.999 MZN)', created_at: iso(0.4) },
  { id: 'al3', user_id: 'u-inst2', user_name: 'João Mabjaia', action: 'course.created', details: 'Curso criado: JavaScript do Zero ao Avançado', created_at: iso(1) },
  { id: 'al4', user_id: 'u-stud1', user_name: 'Ernesto Nhaca', action: 'payment.submitted', details: 'Comprovativo M-Pesa enviado', created_at: iso(0.2) },
]

export const DEMO_ASSIGNMENTS: Assignment[] = [
  { id: 'as1', course_id: 'crs1', lesson_id: 'l3', title: 'Trabalho: Calculadora em JavaScript', description: '<p>Crie uma calculadora simples com as 4 operações usando funções.</p>', due_date: iso(-7), created_at: iso(20), course_title: 'JavaScript do Zero ao Avançado' },
]

export const DEMO_ATTEMPTS: QuizAttempt[] = [
  { id: 'qa1', quiz_id: 'q1', lesson_id: 'l4', user_id: 'u-stud1', answers: [{ question_id: 'qq1', answer_text: 'b', is_correct: true }, { question_id: 'qq2', answer_text: 'a', is_correct: true }, { question_id: 'qq3', answer_text: 'json.stringify', is_correct: false }], score: 67, status: 'graded', created_at: iso(27) },
]

export const DEFAULT_SETTINGS: Record<string, unknown> = {
  site_name: 'Carsai LMS',
  site_tagline: 'Aprende hoje, lidera amanhã',
  site_description: 'Plataforma de formação online da Carsai Mozambique. Cursos em programação, marketing, negócios e mais.',
  logo_base64: null,
  primary_color: '#f97316',
  contact_email: 'geral@carsai.co.mz',
  contact_phone: '+258 84 000 0000',
  whatsapp: '+258 84 000 0000',
  address: 'Maputo, Moçambique',
  facebook: 'https://facebook.com/carsaimz',
  instagram: 'https://instagram.com/carsaimz',
  youtube: 'https://youtube.com/@carsaimz',
  currency: 'MZN',
  payment_methods: [
    { name: 'M-Pesa', details: 'Número: 84 000 0000 | Nome: Carsai Mozambique, Lda', icon: 'Smartphone' },
    { name: 'e-Mola', details: 'Número: 86 000 0000 | Nome: Carsai Mozambique, Lda', icon: 'Smartphone' },
    { name: 'M-Kesh', details: 'Número: 82 000 0000 | Nome: Carsai Mozambique, Lda', icon: 'Smartphone' },
    { name: 'PayPal', details: 'geral@carsai.co.mz', icon: 'Globe' },
    { name: 'Transferência Bancária', details: 'BCI — NIB 0008 0000 12345678 91 0', icon: 'Landmark' },
  ],
  become_instructor_info: 'Junte-se aos nossos formadores! Envie o seu currículo e área de especialização através do formulário e a nossa equipa entrará em contacto.',
  terms_content: '<h2>Termos e Condições</h2><p>Ao utilizar o Carsai LMS, concorda com os presentes termos. As inscrições nos cursos são pessoais e intransmissíveis. Os pagamentos são processados através dos métodos indicados na plataforma e estão sujeitos a confirmação do comprovativo.</p><p>É proibida a partilha de credenciais e a redistribuição do conteúdo dos cursos. O acesso às aulas permanece disponível durante a vigência da conta do estudante.</p>',
  privacy_content: '<h2>Política de Privacidade</h2><p>Recolhemos apenas os dados necessários para prestar o serviço: nome, e-mail, telefone e progresso de aprendizagem. Nunca partilhamos os seus dados com terceiros sem consentimento.</p><p>Os comprovativos de pagamento são armazenados de forma segura e utilizados apenas para verificação administrativa. Pode solicitar a eliminação da sua conta a qualquer momento.</p>',
  chatbot_enabled: true,
  chatbot_provider: 'zai',
  chatbot_model: 'glm-4.5-flash',
  chatbot_api_key: '',
  chatbot_base_url: '',
  chatbot_system_prompt: 'És o assistente virtual do Carsai LMS, plataforma da Carsai Mozambique. Responde em português de forma amigável e ajuda os utilizadores com cursos, inscrições, pagamentos e suporte técnico.',
  chatbot_sources: 'A Carsai Mozambique (carsaimz) é uma empresa tecnológica moçambicana. A plataforma aceita M-Pesa, e-Mola, M-Kesh, PayPal e transferência. Suporte: geral@carsai.co.mz | +258 84 000 0000.',
  installed: false,
}
