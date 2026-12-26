window.QA_COURSE = {
  title: 'Verification & Quality Engineering',
  subtitle: 'Как заменить ручной QA с помощью ИИ и не уронить прод · Go + Web + E2E (2026)',
  sourceBasis:
    'Курс построен вокруг связки «Риск в проде → Слой проверки → Независимость от реализации → Сигнал в CI». Вся практика ориентирована на инженера с Go-бэкендом и ИИ-агентами, который закрывает историю под ключ без отдельного QA-отдела. Опора: Vladimir Khorikov (Unit Testing Principles), Google Testing Blog (Software Engineering at Google), Martin Fowler, Testcontainers, Playwright, Go testing/synctest и практики верификации ИИ-кода 2025–2026 годов.',
  categories: [
    'Фундамент и тест-дизайн',
    'Go, БД и Kafka',
    'Контракты и границы',
    'Фронтенд и Playwright E2E',
    'Верификация ИИ-кода',
    'Нагрузка, хаос и прод',
    'CI/CD и культура качества'
  ],
  riskMatrix: [
    {
      id: 'money-tx',
      label: 'Деньги, остатки и транзакции',
      primaryLayer: 'Real DB Integration + Race Test',
      whatToTest: 'Конкурентные списания из 10–20 горутин, двойная отправка с тем же Idempotency-Key, частичный откат транзакции, округление и переполнение.',
      neverMock: 'PostgreSQL, уровень изоляции, блокировки SELECT FOR UPDATE и уникальные индексы.',
      aiTrap: 'ИИ мокает репозиторий в памяти и проверяет, что метод вызвался 1 раз — реальный Write Skew или дубль при ретрае проходит незамеченным.',
      lessons: ['09-real-database-testing-testcontainers', '10-testing-isolation-and-idempotency', '25-property-based-and-fuzz-testing']
    },
    {
      id: 'sql-migrations',
      label: 'SQL-запросы, индексы и миграции',
      primaryLayer: 'Testcontainers Postgres + EXPLAIN',
      whatToTest: 'Накат и откат миграций на непустых данных, реальные constraint/NULL/timezone-кейсы, отсутствие блокирующих DDL и деградации плана запроса.',
      neverMock: 'SQL-драйвер (go-sqlmock почти всегда тестирует строку запроса, а не реальный результат базы).',
      aiTrap: 'ИИ генерирует go-sqlmock с заранее подставленным ответом, и тест «зелёный», даже если в SQL опечатка или синтаксическая ошибка.',
      lessons: ['05-test-doubles-and-mock-hell', '09-real-database-testing-testcontainers', '16-backward-compatibility-and-migrations']
    },
    {
      id: 'kafka-async',
      label: 'Kafka, Outbox и асинхронные воркеры',
      primaryLayer: 'Transport-level Functional Test',
      whatToTest: 'Повторная доставка того же события (at-least-once), битый JSON (poison pill → DLQ), порядок сообщений и падение после записи в БД до коммита offset.',
      neverMock: 'Сериализацию сообщений, consumer processor, таблицу дедупликации и запись в реальную БД.',
      aiTrap: 'ИИ тестирует только внутренний usecase с готовой Go-структурой, пропуская слой парсинга JSON/Protobuf и роутинг в DLQ.',
      lessons: ['11-kafka-queues-and-async-testing', '10-testing-isolation-and-idempotency', '30-chaos-and-fault-injection']
    },
    {
      id: 'api-contracts',
      label: 'REST / gRPC / OpenAPI контракты',
      primaryLayer: 'Schema Diff + Contract Tests',
      whatToTest: 'Обратная совместимость (удаление/переименование полей, смена типа, enum), коды ошибок 400/401/403/409/429, границы валидации и старые клиенты.',
      neverMock: 'Сериализатор JSON/Protobuf, middleware авторизации и валидацию входной схемы.',
      aiTrap: 'Агент правит одновременно и бэкенд, и фронтенд в одном PR, молча ломая мобильное приложение старой версии или партнёрский вебхук.',
      lessons: ['12-http-grpc-middleware-testing', '13-schema-contracts-openapi-protobuf', '14-consumer-driven-contracts-pact', '16-backward-compatibility-and-migrations']
    },
    {
      id: 'frontend-flow',
      label: 'Критическая форма / чекаут во фронте',
      primaryLayer: 'Vitest + MSW + Playwright Smoke',
      whatToTest: 'Заполнение и валидация, двойной клик по «Оплатить», медленный ответ и ошибка 500, сохранение состояния, клавиатурная навигация.',
      neverMock: 'Реальный браузерный поток на 5–10 главных путях выручки и реальные CSS/visibility-ограничения в Playwright.',
      aiTrap: 'ИИ тестирует внутренний стейт компонента через снапшоты или хрупкие CSS-селекторы вместо поведения пользователя.',
      lessons: ['17-frontend-testing-layers-vitest', '18-network-mocking-msw-and-states', '19-playwright-architecture-and-locators', '22-minimal-e2e-smoke-suite']
    },
    {
      id: 'ai-generated-pr',
      label: 'Большой PR, написанный ИИ-агентом',
      primaryLayer: 'Spec-First + Independent Audit + Mutation',
      whatToTest: 'Соответствие исходным критериям приёмки, права доступа (IDOR), граничные значения, реальное падение тестов при поломке условия.',
      neverMock: 'Независимый аудит (нельзя доверять тестам, написанным тем же агентом после кода в том же контексте).',
      aiTrap: 'Агент подгоняет тест под собственный баг («assertion mirrors implementation»), создавая 95% coverage с нулевой защитой.',
      lessons: ['01-verification-mindset-ai-era', '23-why-ai-tests-lie', '24-spec-first-and-independent-audit', '26-mutation-testing-and-test-quality']
    },
    {
      id: 'go-concurrency',
      label: 'Конкурентность, воркеры и таймеры в Go',
      primaryLayer: 'go test -race + synctest + goleak',
      whatToTest: 'Отсутствие data races, закрытие каналов и graceful shutdown при отмене context, утечки горутин и граничные срабатывания таймаутов.',
      neverMock: 'Реальный планировщик конкурентности при прогоне с -race и стресс-повторами (-count=20).',
      aiTrap: 'ИИ вставляет time.Sleep(100 * time.Millisecond) в тесты — в локальном прогоне всё зелёное, а в CI тест стабильно флейкает.',
      lessons: ['07-go-table-driven-and-subtests', '08-concurrency-and-race-testing', '20-fighting-flaky-e2e-tests']
    },
    {
      id: 'llm-rag-feature',
      label: 'AI / LLM / RAG-фича в продукте',
      primaryLayer: 'Golden Evals + Guardrails + ACL Tests',
      whatToTest: 'Изоляция прав доступа (ACL) в retrieval, валидность structured output, защита от prompt injection и стабильность метрик на золотом датасете из 50–200 кейсов.',
      neverMock: 'Реальную проверку прав доступа в базе и прогон eval-выборки перед сменой промпта или модели.',
      aiTrap: 'Проверка «на 3 ручных примерах в чате» — после правки промпта 20% остальных сценариев тихо деградируют.',
      lessons: ['27-testing-ai-and-llm-features-evals', '28-security-verification-in-ci', '32-observability-as-verification']
    }
  ],
  modules: [
    {
      id: 'm1-foundations',
      code: '01',
      level: 'Фундамент · Core',
      title: 'Физика верификации и тест-дизайн в эпоху ИИ',
      summary: 'Почему 90% покрытия на моках даёт ложное спокойствие, как выделять 10 критических кейсов из любой фичи и как проектировать код, который легко проверять.',
      lessons: [
        {
          id: '01-verification-mindset-ai-era',
          number: '01',
          category: 'Фундамент и тест-дизайн',
          level: 'Core → Staff+',
          layerTag: 'Mindset · AI Era',
          readTime: '24 мин',
          title: 'Физика качества в эпоху ИИ: почему 90% coverage на моках не спасает прод',
          summary: 'Как меняется роль тестирования, когда код и тесты генерируют агенты; четыре столпа ценности теста (защита от регрессий, стойкость к рефакторингу, скорость, простота) и формула ложной уверенности.',
          risk: 'Команда рапортует о 90% coverage, а прод падает на первом же реальном SQL, гонке или кривом JSON.',
          shield: 'Отбор проверок по цене бизнес-отказа, независимость тестов от деталей реализации и реальные границы системы.',
          topics: ['4 столпа ценности теста (Хориков)', 'Почему Line Coverage обманывает', 'Эффект «ИИ подгоняет тест под баг»', 'Стоимость дефекта по этапам', 'Роль инженера-владельца качества без QA'],
          references: [
            'Vladimir Khorikov — Unit Testing Principles, Practices, and Patterns, Ch. 1–4',
            'Titus Winters, Tom Manshreck, Hyrum Wright — Software Engineering at Google (Ch. 11: Testing Overview)',
            'Martin Fowler — Test Coverage & Practical Test Pyramid',
            'Kent C. Dodds — Write tests. Not too many. Mostly integration.'
          ]
        },
        {
          id: '02-risk-based-test-strategy',
          number: '02',
          category: 'Фундамент и тест-дизайн',
          level: 'Core → Senior',
          layerTag: 'Strategy · Risk',
          readTime: '22 мин',
          title: 'Тест-стратегия и риск-анализ: какие 10 кейсов реально держат выручку',
          summary: 'Как за 10 минут до начала кодирования разметить задачу по матрице «Вероятность × Ущерб», отделить критические инварианты от косметики и составить короткий план верификации для PR.',
          risk: 'Трата часов на тесты тривиальных геттеров при полном отсутствии проверок на списаниях, правах доступа и отмене заказа.',
          shield: 'Риск-ориентированный тест-план на 1 абзац в описании задачи до написания кода.',
          topics: ['Матрица Вероятность × Ущерб', 'Инварианты домена (деньги, права, статусы)', 'Классификация Tier-0 / Tier-1 / Tier-2', 'Бюджет времени на верификацию фичи'],
          references: [
            'James Bach & Michael Bolton — Rapid Software Testing (Risk-Based Testing)',
            'Google Testing Blog — Just Say No to More End-to-End Tests'
          ]
        },
        {
          id: '03-equivalence-boundaries-state-tables',
          number: '03',
          category: 'Фундамент и тест-дизайн',
          level: 'Core → Senior',
          layerTag: 'Test Design',
          readTime: '23 мин',
          title: 'Тест-дизайн без воды: классы эквивалентности, границы и таблицы состояний',
          summary: 'Четыре классических инструмента сильного QA, которые должен знать каждый инженер: разбиение на классы эквивалентности, граничные значения (BVA), таблицы решений и графы переходов статусов (FSM).',
          risk: 'Пропущенные off-by-one границы (0, -1, 100%, пустой массив, високосный год) и нелегальные переходы статусов заказа.',
          shield: 'Систематическая матрица входов и переходов FSM, которую легко передать ИИ для генерации table-driven тестов.',
          topics: ['Классы эквивалентности', 'Boundary Value Analysis (min-1, min, max, max+1)', 'Таблицы решений (Decision Tables)', 'State Transition Testing (графы статусов)', 'Pairwise для комбинаций параметров'],
          references: [
            'Lee Copeland — A Practitioner’s Guide to Software Test Design',
            'Cem Kaner — Lessons Learned in Software Testing'
          ]
        },
        {
          id: '04-testing-trophy-vs-pyramid',
          number: '04',
          category: 'Фундамент и тест-дизайн',
          level: 'Core → Staff',
          layerTag: 'Architecture · Layers',
          readTime: '21 мин',
          title: 'Пирамида против Трофея тестирования: реальные границы unit, integration и E2E',
          summary: 'Почему классическая пирамида 2009 года плохо работает для CRUD-микросервисов и современных SPA; что даёт Testing Trophy и тестирование через публичный контракт (sociable vs solitary tests).',
          risk: 'Либо «мороженое» из 400 медленных падающих E2E, либо «лепёшка» из 2 000 хрупких unit-тестов, не ловящих стыки.',
          shield: 'Распределение проверок по профилю сервиса: чистая логика — unit, бизнес-потоки — integration с реальной БД, главные пути — тонкий E2E.',
          topics: ['Пирамида Кона vs Трофей Доддса vs Соты Spotify', 'Solitary vs Sociable Unit Tests', 'Где живёт 80% багов в веб-сервисах (на стыках!)', 'Подбор пропорции слоёв под тип сервиса'],
          references: [
            'Spotify Engineering — Testing of Microservices (Testing Honeycomb)',
            'Kent C. Dodds — The Testing Trophy and Testing Classifications',
            'Martin Fowler — UnitTest (Sociable vs Solitary)'
          ]
        },
        {
          id: '05-test-doubles-and-mock-hell',
          number: '05',
          category: 'Фундамент и тест-дизайн',
          level: 'Core → Senior',
          layerTag: 'Doubles & Mocks',
          readTime: '22 мин',
          title: 'Fake, Stub, Spy, Mock: почему чрезмерное мокирование убивает рефакторинг',
          summary: 'Чёткая разница между Fake, Stub, Spy и Mock; правило Хорикова «управляемые vs неуправляемые зависимости»; почему `EXPECT().Call().Times(1)` цементирует код и как заменить моки фейками и контейнерами.',
          risk: 'Любой рефакторинг внутренней структуры ломает 80 тестов, а реальная ошибка интеграции проходит с зелёным CI.',
          shield: 'Моки только на неуправляемых внешних границах (платёжный шлюз, SMS, чужое API); для своей БД — реальный инстанс.',
          topics: ['Таксономия Meszaros: Dummy, Stub, Spy, Mock, Fake', 'Управляемые (своя БД) vs неуправляемые (внешний шлюз) зависимости', 'Overspecification и хрупкие тесты', 'In-memory Fakes с контрактным тест-сьютом'],
          references: [
            'Gerard Meszaros — xUnit Test Patterns',
            'Vladimir Khorikov — Unit Testing, Ch. 5: Mocks and Test Fragility',
            'Google Testing Blog — Don’t Overuse Mocks'
          ]
        },
        {
          id: '06-testable-architecture-seams',
          number: '06',
          category: 'Фундамент и тест-дизайн',
          level: 'Senior → Staff',
          layerTag: 'Design · Seams',
          readTime: '22 мин',
          title: 'Тестируемая архитектура (Go и TS): функциональное ядро, порты и время',
          summary: 'Паттерн Functional Core / Imperative Shell: как отделить сложные бизнес-расчёты от I/O, правильно внедрять `Clock` и генераторы ID/random и избавиться от глобальных синглтонов.',
          risk: 'Бизнес-логика перемешана с `time.Now()`, `uuid.New()` и HTTP-вызовами — любой тест превращается в борьбу с окружением.',
          shield: 'Чистое детерминированное ядро + узкие интерфейсы на стороне потребителя (Go idiomatic interfaces).',
          topics: ['Functional Core, Imperative Shell', 'Узкие интерфейсы на стороне потребителя в Go', 'Инъекция Clock, UUID и Random для детерминизма', 'Швы (Seams) при тестировании legacy-кода'],
          references: [
            'Gary Bernhardt — Boundaries (Functional Core, Imperative Shell)',
            'Michael Feathers — Working Effectively with Legacy Code'
          ]
        }
      ]
    },
    {
      id: 'm2-go-backend-db',
      code: '02',
      level: 'Backend · Go + DB + Kafka',
      title: 'Тестирование Go-бэкенда, конкурентности, БД и Kafka',
      summary: 'Практический арсенал Go-разработчика: от идиоматичных subtests и нового testing/synctest до реального PostgreSQL, гонок транзакций и функциональных тестов Kafka.',
      lessons: [
        {
          id: '07-go-table-driven-and-subtests',
          number: '07',
          category: 'Go, БД и Kafka',
          level: 'Core → Senior',
          layerTag: 'Go · testing',
          readTime: '22 мин',
          title: 'Идиоматичные тесты в Go: table-driven, t.Parallel, golden files и testing/synctest',
          summary: 'Чистые table-driven тесты без каши из 15 булевых флагов, `t.Helper()`, `t.Cleanup()`, `t.TempDir()`, сравнение структур через `go-cmp`, golden files и прорывной пакет Go `testing/synctest` для мгновенного тестирования времени.',
          risk: 'Медленные тесты с `time.Sleep`, нечитаемые падения в `t.Errorf` и гонки при неправильном `t.Parallel()`.',
          shield: 'Детерминированные быстрые Go-тесты с читаемыми диффами и виртуальным временем `synctest`.',
          topics: ['Table-driven тесты: когда хороши, а когда вредят', 't.Parallel, t.Cleanup, t.Helper, t.TempDir', 'go-cmp vs testify/assert', 'Golden files и -update', 'testing/synctest в Go 1.24–1.25+'],
          references: [
            'Go Official Blog — Testing Time (and other asynchronicities) with testing/synctest',
            'Dave Cheney — Prefer Table Driven Tests',
            'Go Wiki — TableDrivenTests'
          ]
        },
        {
          id: '08-concurrency-and-race-testing',
          number: '08',
          category: 'Go, БД и Kafka',
          level: 'Senior → Staff',
          layerTag: 'Go · Concurrency',
          readTime: '24 мин',
          title: 'Гонки, дедлоки и утечки горутин: -race, goleak и стресс-тесты',
          summary: 'Как работает Go Race Detector под капотом (ThreadSanitizer) и что он НЕ ловит (логические гонки и дедлоки), поиск зависших горутин через `uber-go/goleak`, проверка отмены `context` и барьерная синхронизация в тестах.',
          risk: 'Тихая утечка горутин при таймауте клиента или гонка в кэше, которая взрывается только под пиковым трафиком.',
          shield: 'Обязательный `go test -race -count=1`, проверка `goleak.VerifyNone(t)` и барьерные стресс-тесты конкурентных секций.',
          topics: ['Data Race vs Race Condition (логическая гонка)', 'Go Race Detector (-race) и его ограничения', 'uber-go/goleak для утечек горутин', 'Тестирование graceful shutdown и context.WithCancel', 'Стресс-прогон -count=N и -shuffle=on'],
          references: [
            'The Go Memory Model & Data Race Detector Documentation',
            'Uber Engineering — goleak: Goroutine Leak Detector'
          ]
        },
        {
          id: '09-real-database-testing-testcontainers',
          number: '09',
          category: 'Go, БД и Kafka',
          level: 'Core → Senior',
          layerTag: 'PostgreSQL · Testcontainers',
          readTime: '24 мин',
          title: 'Тестирование с реальным PostgreSQL: Testcontainers, изоляция и скорость',
          summary: 'Почему `go-sqlmock` — антипаттерн, как поднимать один общий контейнер PostgreSQL на пакет за 2 секунды, изолировать тесты (откат транзакции vs TRUNCATE vs отдельная схема/БД на тест) и прогонять реальные миграции.',
          risk: 'Моки скрывают ошибки SQL-диалекта, NULL-логики, триггеров, ограничений FOREIGN KEY и типов JSONB.',
          shield: 'Быстрые интеграционные тесты на реальном Postgres через Testcontainers с полной изоляцией параллельных тестов.',
          topics: ['Почему go-sqlmock врёт', 'Testcontainers-go: один контейнер на TestMain', '3 стратегии изоляции: Tx rollback, Schema-per-test, Template DB', 'Прогон реальных миграций (goose / golang-migrate)', 'Автопроверка N+1 и Seq Scan в тестах'],
          references: [
            'Testcontainers for Go Documentation',
            'Brandur Leach — Fast, Isolated PostgreSQL Tests'
          ]
        },
        {
          id: '10-testing-isolation-and-idempotency',
          number: '10',
          category: 'Go, БД и Kafka',
          level: 'Senior → Staff+',
          layerTag: 'ACID · Idempotency',
          readTime: '24 мин',
          title: 'Тестирование транзакций, гонок UPDATE, Write Skew и идемпотентности',
          summary: 'Как намеренно воспроизвести в автотесте двойное списание, Lost Update, Write Skew и дедлок (через барьер из 20 горутин и `sync.WaitGroup`), и как проверить, что `Idempotency-Key` и `SELECT FOR UPDATE` действительно держат удар.',
          risk: 'Обычный последовательный тест проходит на ура, а два параллельных запроса в проде дважды списывают деньги или создают дубль заказа.',
          shield: 'Барьерные конкурентные тесты против реального Postgres: 20 одновременных запросов → ровно 1 списание и 0 отрицательных остатков.',
          topics: ['Паттерн барьерного теста (Start Gate) в Go', 'Воспроизведение Lost Update и Write Skew', 'Тестирование Idempotency-Key (повтор + параллельный in-flight)', 'Проверка ретраев на serialization_failure (SQLSTATE 40001)', 'Инвариант двойной записи в биллинге'],
          references: [
            'Martin Kleppmann — Hermitage Test Suite',
            'Stripe Engineering — Designing Robust and Predictable APIs with Idempotency'
          ]
        },
        {
          id: '11-kafka-queues-and-async-testing',
          number: '11',
          category: 'Go, БД и Kafka',
          level: 'Senior → Staff',
          layerTag: 'Kafka · Outbox',
          readTime: '24 мин',
          title: 'Функциональные тесты Kafka, Outbox и очередей с транспортного слоя',
          summary: 'Как тестировать консьюмеры от самого входа (`Processor.Process` → парсинг → usecase → реальная БД), проверять повторную доставку, битый payload (DLQ), публикацию в Outbox и асинхронные ожидания без `time.Sleep`.',
          risk: 'Консьюмер падает на одном битом сообщении и бесконечно ретраит партицию, либо дублирует эффект при ребалансировке.',
          shield: 'Сквозной функциональный тест консьюмера (включая сериализацию, идемпотентность, DLQ и Outbox-таблицу).',
          topics: ['Тестирование с транспортного слоя (JSON/Protobuf → Processor → DB)', 'At-least-once: проверка повторного прогона одного offset', 'Poison pill и маршрутизация в DLQ', 'Тестирование Transactional Outbox', 'assert.Eventually вместо time.Sleep'],
          references: [
            'Confluent — Testing Apache Kafka Applications',
            'Testcontainers Redpanda / Kafka Module Docs'
          ]
        },
        {
          id: '12-http-grpc-middleware-testing',
          number: '12',
          category: 'Go, БД и Kafka',
          level: 'Core → Senior',
          layerTag: 'HTTP · gRPC',
          readTime: '21 мин',
          title: 'Тестирование HTTP/gRPC-транспорта: валидация, AuthN/AuthZ и коды ошибок',
          summary: 'Как гонять реальный роутер (`httptest.NewServer` / `bufconn` для gRPC) вместе со всем стеком middleware: JWT/ACL-проверки, лимиты тела, таймауты, сериализация дат/null и маппинг доменных ошибок в статусы.',
          risk: 'Хендлер протестирован напрямую, но забытый middleware авторизации открыл ручку наружу или отдал 500 вместо 404/409.',
          shield: 'Функциональные тесты через полный стек роутера и матрица прав доступа (аноним / чужой юзер / админ) на каждый эндпоинт.',
          topics: ['httptest.NewServer vs httptest.NewRecorder', 'gRPC тестирование в памяти через bufconn', 'Матрица AuthN/AuthZ (401 vs 403 vs 404/IDOR)', 'Проверка контрактов ошибок и JSON-сериализации', 'Контекстные таймауты и отмена клиента'],
          references: [
            'Go net/http/httptest Documentation',
            'gRPC-Go Testing with bufconn Guide'
          ]
        }
      ]
    },
    {
      id: 'm3-contracts-boundaries',
      code: '03',
      level: 'Boundaries · Senior',
      title: 'Контрактное тестирование и границы сервисов',
      summary: 'Когда ИИ одновременно правит и бэк, и фронт, именно строгие контракты не дают сломать соседние сервисы, старые клиенты и внешние интеграции.',
      lessons: [
        {
          id: '13-schema-contracts-openapi-protobuf',
          number: '13',
          category: 'Контракты и границы',
          level: 'Core → Senior',
          layerTag: 'OpenAPI · Protobuf',
          readTime: '22 мин',
          title: 'Контракты как первый тест: oasdiff, buf breaking и валидация схем в CI',
          summary: 'Автоматический гейт в PR, который за 2 секунды ловит ломающие изменения API: `oasdiff` для OpenAPI, `buf breaking` для Protobuf, проверка соответствия реальных ответов сервера спецификации (Schemathesis / kin-openapi).',
          risk: 'Переименовали поле или поменяли тип с `int` на `string` — локальные тесты зелёные, а клиенты и смежные сервисы падают.',
          shield: 'CI-проверка diff контракта против main + валидация реальных ответов хендлеров по OpenAPI-схеме.',
          topics: ['Что считается breaking change в REST и gRPC', 'oasdiff в CI для OpenAPI 3.x', 'buf breaking и buf lint для Protobuf', 'Schemathesis: автоматический фаззинг по OpenAPI-спеке'],
          references: [
            'Buf Documentation — Breaking Change Detection',
            'oasdiff & Schemathesis Documentation'
          ]
        },
        {
          id: '14-consumer-driven-contracts-pact',
          number: '14',
          category: 'Контракты и границы',
          level: 'Senior → Staff',
          layerTag: 'CDC · Pact',
          readTime: '21 мин',
          title: 'Consumer-Driven Contracts (Pact) против общего стенда: когда окупаются',
          summary: 'Как Pact решает боль «упал общий staging — никто не может релизиться», почему в маленьких командах он бывает оверинжинирингом и как выбрать между Schema-First (OpenAPI/Buf) и Pact.',
          risk: 'Сборка хрупкого staging-стенда из 25 сервисов, который вечно сломан и блокирует релизы на дни.',
          shield: 'Осознанный выбор: OpenAPI/Buf для большинства задач, Pact — когда у провайдера много независимых команд-потребителей.',
          topics: ['Механика Pact: Consumer → Broker → Provider Verification', 'Can-I-Deploy матрица совместимости', 'Сравнение: OpenAPI/Protobuf vs Pact vs Staging E2E', 'Когда Pact приносит больше боли, чем пользы'],
          references: [
            'Pact Documentation — Consumer-Driven Contract Testing',
            'Martin Fowler — ContractTest'
          ]
        },
        {
          id: '15-testing-external-dependencies-wiremock',
          number: '15',
          category: 'Контракты и границы',
          level: 'Core → Senior',
          layerTag: 'External APIs · WireMock',
          readTime: '21 мин',
          title: 'Внешние API и вебхуки: WireMock, симуляция 500/таймаутов и Circuit Breaker',
          summary: 'Почему нельзя ходить в реальный Stripe/банки из CI, как через локальный HTTP-сервер или WireMock проверять 429/502/битый JSON/обрыв соединения и убеждаться, что ретраи и Circuit Breaker работают.',
          risk: 'Интеграция проверена только на 200 OK; когда внешний шлюз отвечает 30 секунд или шлёт HTML вместо JSON, падает весь ваш сервис.',
          shield: 'Набор негативных сценариев на границе внешнего клиента: таймаут, 429 Retry-After, 5xx, обрыв TCP и дубль вебхука.',
          topics: ['httptest / WireMock для эмуляции внешних провайдеров', 'Тестирование таймаутов, ретраев и backoff', 'Проверка Circuit Breaker (открытие → half-open → закрытие)', 'Тестирование входящих вебхуков (HMAC-подпись и replay)'],
          references: [
            'WireMock Documentation — Fault & Delay Simulation',
            'Michael Nygard — Release It! (Stability Patterns)'
          ]
        },
        {
          id: '16-backward-compatibility-and-migrations',
          number: '16',
          category: 'Контракты и границы',
          level: 'Senior → Staff',
          layerTag: 'Zero-Downtime · N-1',
          readTime: '22 мин',
          title: 'Тестирование обратной совместимости: N-1/N+1 релизы и миграции БД',
          summary: 'Во время rolling update 5 минут работают одновременно старая (N) и новая (N+1) версии кода на одной схеме БД. Как автоматически проверять совместимость миграций, кэша Redis и старых мобильных приложений.',
          risk: 'Миграция переименовала колонку или поменяла формат кэша — во время деплоя сыпятся 500, а откат кода вообще невозможен.',
          shield: 'Автотест N-1 (запуск старой версии бинарника против новой схемы БД) и проверка Expand-Contract шагов.',
          topics: ['Совместимость N и N+1 во время rolling deploy', 'Тест отката (Rollback Test) и миграции на непустой БД', 'Версионирование ключей кэша и сообщений в очереди', 'Матрица совместимости мобильных клиентов'],
          references: [
            'Thoughtworks — Evolutionary Database Design',
            'Martin Fowler — Parallel Change (Expand and Contract)'
          ]
        }
      ]
    },
    {
      id: 'm4-frontend-playwright',
      code: '04',
      level: 'Full-Stack · Vitest + Playwright',
      title: 'Фронтенд-тестирование и сквозной E2E на Playwright',
      summary: 'Как бэкендеру закрывать качество клиентской части без армии ручных тестировщиков: поведенческие тесты компонентов, перехват сети MSW и 3-минутный безфлейковый Playwright.',
      lessons: [
        {
          id: '17-frontend-testing-layers-vitest',
          number: '17',
          category: 'Фронтенд и Playwright E2E',
          level: 'Core → Senior',
          layerTag: 'Vitest · RTL',
          readTime: '22 мин',
          title: 'Слои фронтенд-тестов (Vitest + Testing Library): поведение вместо деталей',
          summary: 'Почему снапшот-тесты и проверка внутреннего стейта компонентов — мусор, как тестировать UI глазами пользователя (`getByRole`, `getByLabelText`, `userEvent`) и что проверять в Vitest, а что отдать Playwright.',
          risk: 'ИИ нагенерил 50 снапшотов, которые падают от смены класса Tailwind, но пропускают сломанную кнопку отправки формы.',
          shield: 'Тесты поведения по доступным ролям и контрактам взаимодействия, устойчивые к перевёрстке.',
          topics: ['Vitest + Testing Library (React/Vue)', 'Приоритет запросов: Role → Label → Text → TestId', 'Почему Snapshot-тесты почти всегда вредны', 'Тестирование чистых сторов, валидаторов и форматтеров'],
          references: [
            'Testing Library Guiding Principles (Kent C. Dodds)',
            'Vitest Documentation — Browser Mode & Component Testing'
          ]
        },
        {
          id: '18-network-mocking-msw-and-states',
          number: '18',
          category: 'Фронтенд и Playwright E2E',
          level: 'Core → Senior',
          layerTag: 'MSW · UI States',
          readTime: '22 мин',
          title: 'MSW и проверка всех состояний UI: Loading, Empty, Error, гонки и откат',
          summary: 'Как с помощью Mock Service Worker перехватывать реальные HTTP-запросы без мока `fetch`/axios, проверять все 5 состояний экрана, двойной клик на submit, гонку быстрого поиска и откат Optimistic UI при 500.',
          risk: 'На happy path форма работает, но при 500-й ошибке кнопка навсегда зависает в спиннере, а быстрый ввод в поиск показывает устаревший ответ.',
          shield: 'Обязательная матрица состояний через MSW: задержка ответа, пустой список, 422 валидация, 500 сбой и out-of-order ответы.',
          topics: ['MSW (Mock Service Worker): один слой моков для тестов и сторибука', 'Проверка состояний Empty / Loading / Error / Partial', 'Тестирование гонок ответов (out-of-order responses)', 'Оптимистичные обновления и rollback при ошибке'],
          references: [
            'MSW (Mock Service Worker) Documentation',
            'Kent C. Dodds — Stop Mocking Fetch'
          ]
        },
        {
          id: '19-playwright-architecture-and-locators',
          number: '19',
          category: 'Фронтенд и Playwright E2E',
          level: 'Core → Senior',
          layerTag: 'Playwright · E2E',
          readTime: '24 мин',
          title: 'Playwright изнутри: auto-waiting, устойчивые локаторы и чистый Page Object',
          summary: 'Почему Playwright вытеснил Selenium и Cypress: изолированные BrowserContexts за миллисекунды, встроенный actionability/auto-waiting, веб-ассерты `expect(locator)`, `data-testid` без фанатизма и простой Page Object.',
          risk: 'Хрупкие XPath/CSS-цепочки вроде `div > div:nth-child(3) > button` и ручные `waitForTimeout(3000)` превращают E2E в обузу.',
          shield: 'Семантические локаторы + `expect` с авто-ретраем + тонкие хелперы шагов без трёхэтажных абстракций.',
          topics: ['BrowserContext и параллельная изоляция', 'Auto-waiting и web-first assertions', 'Иерархия локаторов (getByRole, getByLabel, getByTestId)', 'Auth storageState: логинимся 1 раз через API', 'Playwright Trace Viewer для отладки за 30 секунд'],
          references: [
            'Playwright Official Docs — Best Practices & Locators',
            'Playwright Trace Viewer & Fixtures Guide'
          ]
        },
        {
          id: '20-fighting-flaky-e2e-tests',
          number: '20',
          category: 'Фронтенд и Playwright E2E',
          level: 'Senior → Staff',
          layerTag: 'Playwright · Anti-Flake',
          readTime: '23 мин',
          title: 'Анатомия и лечение flaky E2E-тестов: данные, время, сеть и карантин',
          summary: 'Семь главных причин, почему E2E-тест падает «раз в пять прогонов»: общие тестовые аккаунты, гонка с фоновыми запросами, анимации, время/таймзоны и нехватка CPU в CI — и чёткий протокол лечения и карантина.',
          risk: 'При 5% флейков на тест прогон из 30 тестов зелёный лишь с вероятностью 21% — команда перестаёт верить CI и жмёт Rerun.',
          shield: 'Уникальные данные через API-сидинг на каждый тест, запрет `waitForTimeout`, `retries` только с алертом на flake rate и жёсткий карантин.',
          topics: ['Математика флейков: (1 - p)^N убивает доверие к CI', 'Изоляция данных: API seeding вместо общего стейта', 'Ожидание ответа сети и детерминированное время (page.clock)', 'Отключение анимаций и борьба с layout shift', 'Политика карантина и трекинг Flake Rate'],
          references: [
            'Google Testing Blog — Flaky Tests at Google and How We Mitigate Them',
            'Playwright — Clock API & Debugging Flaky Tests'
          ]
        },
        {
          id: '21-visual-regression-and-a11y-testing',
          number: '21',
          category: 'Фронтенд и Playwright E2E',
          level: 'Core → Senior',
          layerTag: 'Visual · A11y',
          readTime: '20 мин',
          title: 'Визуальная регрессия, адаптив и автотесты доступности (axe-core)',
          summary: 'Как автоматически ловить разъехавшуюся вёрстку (особенно после правок ИИ), обрезанный текст на мобильных, сломанную тёмную тему и критические проблемы доступности (`@axe-core/playwright`, фокус, контраст).',
          risk: 'Логика работает, но кнопка «Купить» на экране 375px уехала за край или пропал контраст в тёмной теме.',
          shield: 'Точечные скриншот-проверки критических экранов в Docker (фиксированные шрифты) + автоматический скан axe-core в E2E.',
          topics: ['toHaveScreenshot() и маскировка динамических областей', 'Почему скриншоты на macOS отличаются от Linux CI', 'Проверка брейкпоинтов (mobile/desktop) и dark mode', 'Автопроверка WCAG через @axe-core/playwright и Tab-навигация'],
          references: [
            'Playwright Visual Comparisons & Accessibility Testing Docs',
            'Deque — axe-core Rules & WCAG Automation Limits'
          ]
        },
        {
          id: '22-minimal-e2e-smoke-suite',
          number: '22',
          category: 'Фронтенд и Playwright E2E',
          level: 'Senior → Staff',
          layerTag: 'E2E Strategy · CI',
          readTime: '20 мин',
          title: 'E2E-контур за 3 минуты в CI: отбор критических путей вместо 500 тестов',
          summary: 'Как спроектировать минимальный, но непробиваемый набор из 8–15 сквозных сценариев (Critical User Journeys), скомбинировать API-подготовку с UI-проверкой и спускать детали ниже — в Vitest и Go-интеграцию.',
          risk: 'Попытка перенести всю регрессию ручного QA в Playwright приводит к 45-минутному CI, который все ненавидят.',
          shield: 'Короткий 3-минутный E2E-контур только по путям денег и ядра + спуск всех комбинаций в быстрые слои.',
          topics: ['Отбор 8–15 Critical User Journeys (CUJ)', 'API setup + UI assert (гибридный E2E)', 'Что перенести из E2E в Vitest/MSW и Go', 'Шардирование и запуск за 3 минуты в PR'],
          references: [
            'Google Testing Blog — Testing on the Toilet: Keep E2E Tests Focused',
            'Playwright Sharding & CI Best Practices'
          ]
        }
      ]
    },
    {
      id: 'm5-ai-verification-advanced',
      code: '05',
      level: 'AI Era · Senior → Staff+',
      title: 'Верификация ИИ-кода, фаззинг, мутации и LLM Evals',
      summary: 'Сердце курса 2026 года: как не попасть в ловушку «ИИ написал код и сам себя похвалил тестом», как ломать код свойствами, мутациями и проверять недетерминированные AI-фичи.',
      lessons: [
        {
          id: '23-why-ai-tests-lie',
          number: '23',
          category: 'Верификация ИИ-кода',
          level: 'Core → Staff',
          layerTag: 'AI Verification',
          readTime: '23 мин',
          title: 'Почему тесты от ИИ часто врут: тавтологии, подгонка под баг и избыточные моки',
          summary: 'Пять фирменных антипаттернов тестов, которые генерируют LLM: зеркалирование формулы из кода в тест, мокирование тестируемого слоя, проверка `err == nil` без проверки результата, игнорирование негативных веток и «зелёные» тесты на мёртвый код.',
          risk: 'Вы принимаете PR с 20 новыми тестами от агента, но ни один из них не упадёт, если перепутать знак `>` на `<` или убрать проверку прав.',
          shield: 'Чек-лист ревью ИИ-тестов за 2 минуты и тест «сломай одну строчку кода — упал ли тест?».',
          topics: ['Тавтологические тесты (implementation mirroring)', 'Ослабленные ассерты (assert no error без проверки эффекта)', 'Мокирование вместо реальной логики', 'Скрытая подгонка ожидаемого значения под ошибочный вывод', 'Быстрый аудит PR с ИИ-тестами'],
          references: [
            'Meta Engineering — Automated Test Generation & Mutation-Guided Testing (ACH, 2025)',
            'Martin Fowler — Exploring Generative AI in Software Testing'
          ]
        },
        {
          id: '24-spec-first-and-independent-audit',
          number: '24',
          category: 'Верификация ИИ-кода',
          level: 'Senior → Staff+',
          layerTag: 'Spec-First · Dual Agent',
          readTime: '24 мин',
          title: 'Паттерн «Спека → Тест → Код» и независимый агент-верификатор',
          summary: 'Как перевернуть работу с агентом, чтобы ИИ реально заменял QA: сначала фиксируем однозначные критерии и инварианты, пишем/генерируем падающие тесты ДО реализации, а после кода запускаем второго агента-аудитора с чистым контекстом на поиск дыр.',
          risk: 'Один агент в одном чате пишет и фичу, и тесты — он разделяет собственные слепые зоны и подтверждает свои же неверные допущения.',
          shield: 'Разделение ролей (Spec → Red Tests → Green Code → Independent Adversarial Auditor) + жёсткие локальные гейты.',
          topics: ['Spec-First / TDD с кодинг-агентами', 'Принцип красного теста до реализации', 'Независимый агент-верификатор (Adversarial Review)', 'Как формулировать критерии приёмки без двусмысленностей', 'Сборка собственного конвейера верификации PR'],
          references: [
            'Anthropic & OpenAI Engineering — Agentic Verification & Spec-Driven Workflows',
            'Kent Beck — Test Driven Development: By Example'
          ]
        },
        {
          id: '25-property-based-and-fuzz-testing',
          number: '25',
          category: 'Верификация ИИ-кода',
          level: 'Senior → Staff',
          layerTag: 'PBT · Go Fuzzing',
          readTime: '23 мин',
          title: 'Property-Based Testing (rapid) и Go Fuzzing: поиск багов, о которых вы не подумали',
          summary: 'Вместо 5 ручных примеров проверяем свойства на тысячах сгенерированных входов с автоматическим сжатием контрпримера (shrinking): Go `rapid` для инвариантов (round-trip, идемпотентность, сохранение суммы) и встроенный `go test -fuzz` для парсеров и протоколов.',
          risk: 'Ручные кейсы и ИИ проверяют «красивые» входы, а в продакшен прилетает пустой UTF-8, `NaN`, отрицательная скидка или 10 МБ JSON.',
          shield: '5 универсальных свойств (round-trip, оракул, монотонность, идемпотентность, сохранение инварианта) + фаззинг всех внешних парсеров.',
          topics: ['5 шаблонов свойств (Round-trip, Oracle, Invariant, Idempotency, Commutativity)', 'Пакет pgregory.net/rapid в Go + shrinking', 'Встроенный Go Fuzzing (testing.F, corpus, crashers)', 'State-machine property testing для кэшей и БД', 'Где PBT окупается, а где избыточен'],
          references: [
            'Go Official Docs — Tutorial: Getting Started with Fuzzing',
            'Scott Wlaschin — Choosing Properties for Property-Based Testing',
            'pgregory.net/rapid Documentation'
          ]
        },
        {
          id: '26-mutation-testing-and-test-quality',
          number: '26',
          category: 'Верификация ИИ-кода',
          level: 'Senior → Staff',
          layerTag: 'Mutation Testing',
          readTime: '21 мин',
          title: 'Мутационное тестирование: как проверить сами тесты (gremlins / Stryker)',
          summary: 'Как измерить реальную силу тестов вместо бессмысленного Line Coverage: инструмент вносит мелкие баги-мутанты (`>=` → `>`, удаление ветки, инверсия условия) и считает Mutation Score — сколько мутантов поймали ваши тесты.',
          risk: '95% строк кода «выполнено» в тестах, но выживает 40% мутантов — значит ассерты ничего не проверяют.',
          shield: 'Точечный мутационный прогон на критических пакетах (биллинг, права, скидки) через `gremlins` (Go) и `Stryker` (TS) в diff-режиме.',
          topics: ['Как работают мутанты и Mutation Score', 'Эквивалентные мутанты и шум', 'Инструменты: gremlins (Go), Stryker (JS/TS)', 'Почему мутации запускают на критическом ядре и PR-диффе, а не на всём репо'],
          references: [
            'Meta Engineering — Mutation Testing at Scale (FSE 2021 & ACH 2025)',
            'Stryker Mutator & Go gremlins Documentation'
          ]
        },
        {
          id: '27-testing-ai-and-llm-features-evals',
          number: '27',
          category: 'Верификация ИИ-кода',
          level: 'Senior → Staff+',
          layerTag: 'AI Evals · RAG',
          readTime: '25 мин',
          title: 'Верификация AI и LLM-фич: золотые датасеты, Evals, RAG и guardrails',
          summary: 'Как тестировать системы, где нет единственного «точного» ответа: три уровня evals (детерминированные проверки схем/инструментов, золотой датасет 50–200 кейсов, калиброванный LLM-as-a-Judge), метрики RAG (Recall@K, Faithfulness) и защита от prompt injection.',
          risk: 'Правка одной строки промпта чинит кейс директора, но тихо ломает 25% остальных пользовательских запросов или сливает чужой документ.',
          shield: 'Автоматический Eval-контур с пороговыми гейтами, тестами ACL на retrieval и регрессионной выборкой из реальных провалов прода.',
          topics: ['Почему классический `assert.Equal` не работает на LLM', 'Золотой датасет: как собрать первые 50 кейсов из прода', 'Детерминированные гейты: JSON Schema, валидность tool calls, бюджет токенов', 'LLM-as-a-Judge: калибровка с человеком и борьба со смещением', 'Тестирование RAG: Recall@K, Faithfulness и изоляция прав (ACL)'],
          references: [
            'Hamel Husain — Your AI Product Needs Evals',
            'Eugene Yan — Task-Specific LLM Evals That Do & Don’t Work',
            'Anthropic — Demystifying Evals for AI Agents'
          ]
        },
        {
          id: '28-security-verification-in-ci',
          number: '28',
          category: 'Верификация ИИ-кода',
          level: 'Senior → Staff',
          layerTag: 'AppSec · CI Gates',
          readTime: '22 мин',
          title: 'Автопроверка безопасности в CI: IDOR, инъекции, секреты и зависимости',
          summary: 'Базовый автоматический щит без отдельной команды AppSec: `govulncheck`, `gosec`, `Semgrep`, поиск утечек секретов (`gitleaks`), а главное — функциональные тесты авторизации (IDOR/BOLA), которые статический анализатор сам не найдёт.',
          risk: 'ИИ сгенерировал ручку `/api/orders/{id}` без проверки `order.UserID == authUser.ID` — классический IDOR уходит в прод.',
          shield: 'Комбинация SAST/SCA/secret-scanning в CI + обязательный негативный тест «пользователь Б пытается читать/менять ресурс пользователя А».',
          topics: ['SCA и SAST для Go/TS: govulncheck, gosec, Semgrep, npm audit', 'Защита от утечки секретов (gitleaks в pre-commit и CI)', 'Функциональные тесты на IDOR/BOLA и эскалацию прав', 'Проверка SSRF, массового присваивания и AI prompt injection'],
          references: [
            'OWASP API Security Top 10 & Testing Guide',
            'Go Vulnerability Management (govulncheck) Documentation'
          ]
        }
      ]
    },
    {
      id: 'm6-load-chaos-prod',
      code: '06',
      level: 'Production · Senior → Staff+',
      title: 'Нагрузка, хаос и тестирование в продакшене',
      summary: 'Функциональные тесты подтверждают «работает на 1 запросе». Этот модуль учит проверять «выдержит ли 10× трафик, обрыв сети, реплику и как безопасно проверять фичу на живом трафике».',
      lessons: [
        {
          id: '29-load-testing-k6-and-profiles',
          number: '29',
          category: 'Нагрузка, хаос и прод',
          level: 'Senior → Staff',
          layerTag: 'Load · k6',
          readTime: '23 мин',
          title: 'Нагрузочное тестирование (k6 / Vegeta): открытая модель, p99 и точка слома',
          summary: 'Как ставить честный нагрузочный тест без самообмана (open-loop arrival rate против closed-loop VU, прогрев кэша, реалистичные данные), чем отличаются smoke/load/stress/soak тесты и как находить реальный потолок сервиса.',
          risk: 'Сервис держит 100 RPS в локальном тесте, а на распродаже ложится на 250 RPS из-за исчерпания пула соединений или утечки памяти за 4 часа.',
          shield: 'Автоматизируемые сценарии k6 с порогами p95/p99 и error rate + регулярные soak-прогоны перед крупными релизами.',
          topics: ['Open vs Closed Workload Model (Coordinated Omission)', 'Виды прогонов: Smoke, Load, Stress, Spike, Soak', 'Практика на k6: thresholds, сценарии, реалистичный микс запросов', 'Чтение профилей CPU/heap/DB во время теста'],
          references: [
            'Grafana k6 Documentation — Load Testing Types & Open Model',
            'Gil Tene — How NOT to Measure Latency'
          ]
        },
        {
          id: '30-chaos-and-fault-injection',
          number: '30',
          category: 'Нагрузка, хаос и прод',
          level: 'Senior → Staff+',
          layerTag: 'Chaos · Faults',
          readTime: '22 мин',
          title: 'Fault Injection и Chaos Engineering: задержки сети, падение БД и пулы',
          summary: 'Как контролируемо ломать зависимости на стенде (Toxiproxy) и в Kubernetes, проверять поведение при 2-секундной задержке Redis, переключении primary PostgreSQL и исчерпании пула соединений.',
          risk: 'Отказ второстепенного кэша или медленный аналитический сервис утаскивает за собой главный путь оформления заказа.',
          shield: 'Тесты деградации через Toxiproxy (latency/reset/bandwidth) и геймдеи с проверяемой гипотезой устойчивости.',
          topics: ['Toxiproxy в интеграционных тестах (инъекция сетевых сбоев)', 'Проверка деградации при падении кэша и некритичных сервисов', 'Тестирование failover БД и переподключения пулов', 'Минимальный Game Day для небольшой команды'],
          references: [
            'Shopify — Toxiproxy: TCP Proxy to Simulate Network Conditions',
            'Principles of Chaos Engineering (principlesofchaos.org)'
          ]
        },
        {
          id: '31-testing-in-production-canary-shadow',
          number: '31',
          category: 'Нагрузка, хаос и прод',
          level: 'Senior → Staff+',
          layerTag: 'Prod Testing · Canary',
          readTime: '22 мин',
          title: 'Тестирование в продакшене: фича-флаги, Canary, Shadow Traffic и синтетика',
          summary: 'Ни один staging не повторяет прод на 100%. Как разделять деплой и релиз через фича-флаги, проверять новый сервис на зеркальном трафике (Shadow / Dark Launch), раскатывать Canary (1% → 10% → 100%) и держать синтетические пробы.',
          risk: 'Релиз «сразу на 100% пользователей в пятницу» превращает незамеченный edge case в массовый инцидент.',
          shield: 'Разделение deploy/release, теневое сравнение ответов (parity check), автоматический откат канарейки и синтетика критических путей.',
          topics: ['Deploy ≠ Release: фича-флаги и уборка старых флагов', 'Canary rollouts и автоматический откат по метрикам', 'Shadow Traffic (Dark Launch) и сверка ответов без влияния на клиента', 'Синтетический мониторинг (Playwright/HTTP probes 24/7)'],
          references: [
            'Cindy Sridharan — Testing in Production, the Safe Way',
            'Martin Fowler — Feature Toggles (Feature Flags)'
          ]
        },
        {
          id: '32-observability-as-verification',
          number: '32',
          category: 'Нагрузка, хаос и прод',
          level: 'Core → Staff',
          layerTag: 'Observability · Post-Deploy',
          readTime: '21 мин',
          title: 'Наблюдаемость как финальный тест: метрики, логи, трейсы после выкатки',
          summary: 'Верификация не заканчивается зелёной галочкой в GitHub Actions. Как заранее закладывать бизнес-метрики и структурные логи в задачу, проверять релиз за первые 15 минут в проде и отличать шумный алерт от реального симптома.',
          risk: 'Фича выкатилась без 500-х ошибок, но тихо сломала конверсию кнопки или начала плодить тихие ретраи в фоне.',
          shield: 'Чек-лист наблюдаемости на этапе дизайна задачи + 15-минутное окно пост-релизной верификации по RED и бизнес-метрикам.',
          topics: ['Технические (RED/USE) против бизнес-метрик (конверсия, заказы/мин)', 'Корреляция x-request-id и распределённых трейсов OpenTelemetry', 'Алерты на симптомы (SLO burn rate), а не на причины', 'Протокол проверки релиза в первые 15 минут'],
          references: [
            'Charity Majors, Liz Fong-Jones — Observability Engineering',
            'Google SRE Workbook — Alerting on SLOs'
          ]
        },
        {
          id: '33-bug-reproduction-and-regression-loop',
          number: '33',
          category: 'Нагрузка, хаос и прод',
          level: 'Core → Senior',
          layerTag: 'Regression Loop',
          readTime: '20 мин',
          title: 'Протокол бага из прода: репродюсер, регрессионный тест и «почему пропустил CI»',
          summary: 'Как превратить каждый продакшен-инцидент в усиление системы: сначала минимальный падающий тест (на самом дешёвом слое, где баг воспроизводится), потом фикс, затем системный вопрос «какой класс багов мы ещё не ловим?».',
          risk: 'Баг чинят «быстрым хотфиксом» без теста, и через два месяца ИИ-рефакторинг снова возвращает ту же самую ошибку.',
          shield: 'Железное правило: ни один фикс продакшен-бага не мержится без регрессионного теста, воспроизводящего сбой.',
          topics: ['Минимальный репродюсер по логам и трейсам', 'Выбор слоя для регрессионного теста (как можно ниже, но без потери реальности)', 'Анализ дыры в контуре (Escape Analysis)', 'Превращение провалов в правила для агента и линтеры'],
          references: [
            'Andreas Zeller — Why Programs Fail: A Guide to Systematic Debugging',
            'Google Engineering Practices — Regression Testing'
          ]
        }
      ]
    },
    {
      id: 'm7-ci-culture-solo-owner',
      code: '07',
      level: 'Delivery · Senior → Staff+',
      title: 'CI/CD, скорость обратной связи и работа «под ключ» без QA',
      summary: 'Собираем всё в быстрый 5-минутный конвейер CI, честные метрики качества и чёткий Definition of Done для инженера, который сам сдаёт историю в прод.',
      lessons: [
        {
          id: '34-fast-ci-pipeline-architecture',
          number: '34',
          category: 'CI/CD и культура качества',
          level: 'Senior → Staff',
          layerTag: 'CI Speed · 5 min',
          readTime: '22 мин',
          title: 'Быстрый CI-конвейер: распараллеливание, кэши и бюджет 5–10 минут',
          summary: 'Почему 30-минутный CI убивает дисциплину и провоцирует коммитить в обход проверок; двухуровневая схема (быстрый PR-гейт за 5–8 минут + ночные тяжёлые прогоны), шардирование Go/Playwright и запуск только затронутых пакетов.',
          risk: 'Тесты хорошие, но бегут 40 минут — инженеры перестают запускать их локально, а очередь мержа встаёт колом.',
          shield: 'Многоступенчатый CI: линтеры и unit (<1 мин) → параллельные integration/contract + шардированный E2E (<7 мин) → ночные soak/fuzz/mutation.',
          topics: ['Fail-fast стадии пайплайна', 'Кэширование модулей Go, Docker-слоёв и браузеров Playwright', 'Шардирование и параллельный запуск', 'Разделение PR-гейта, merge queue и nightly suite'],
          references: [
            'Dave Farley — Continuous Delivery Pipelines',
            'GitHub Actions & GitLab CI Optimization Patterns'
          ]
        },
        {
          id: '35-test-data-and-ephemeral-envs',
          number: '35',
          category: 'CI/CD и культура качества',
          level: 'Core → Senior',
          layerTag: 'Test Data · Envs',
          readTime: '20 мин',
          title: 'Тестовые данные, фабрики фикстур и эфемерные стенды на каждый PR',
          summary: 'Паттерн Test Data Builder (функциональные опции в Go и фабрики в TS) вместо гигантских SQL-дампов, безопасная анонимизация PII и эфемерные preview-стенды на ветку вместо одного вечно сломанного dev-сервера.',
          risk: 'Один общий SQL-дамп на 500 строк ломает половину тестов при добавлении обязательной колонки, а общий dev-стенд вечно занят чужой веткой.',
          shield: 'Минимальные изолированные билдеры данных прямо в тесте + автоматический preview-стенд на PR для быстрой ручной проверки.',
          topics: ['Test Data Builders и Functional Options в Go', 'Почему общие статические дампы — мина замедленного действия', 'Анонимизация прод-данных (PII/GDPR)', 'Preview / Ephemeral Environments на PR'],
          references: [
            'Nat Pryce — Test Data Builders',
            'Growing Object-Oriented Software, Guided by Tests (Fixtures)'
          ]
        },
        {
          id: '36-quality-metrics-without-gaming',
          number: '36',
          category: 'CI/CD и культура качества',
          level: 'Senior → Staff+',
          layerTag: 'Metrics · DORA',
          readTime: '21 мин',
          title: 'Метрики качества без профанации: CFR, Escape Rate, Flake Rate против 90% coverage',
          summary: 'Закон Гудхарта в действии: почему KPI «90% покрытия» порождает бессмысленные тесты (особенно с ИИ), и какие 4 метрики реально показывают здоровье продукта: Change Failure Rate, Bug Escape Rate, Flake Rate и время CI.',
          risk: 'Руководство вводит жёсткий KPI на coverage — агенты за день набивают 92% бесполезными ассертами, а число инцидентов в проде не падает.',
          shield: 'Дашборд из 4 честных сигналов (CFR, Escape Rate, Flake Rate, CI p90) вместо фетиша покрытия.',
          topics: ['Закон Гудхарта и гейминг Line Coverage', 'DORA: Change Failure Rate (CFR) и MTTR', 'Bug Escape Rate (сколько багов дошло до прода)', 'Flake Rate и CI Feedback Time'],
          references: [
            'Nicole Forsgren, Jez Humble, Gene Kim — Accelerate (DORA Metrics)',
            'Google Testing Blog — Code Coverage Best Practices'
          ]
        },
        {
          id: '37-definition-of-done-solo-owner',
          number: '37',
          category: 'CI/CD и культура качества',
          level: 'Senior → Staff+',
          layerTag: 'DoD · Ownership',
          readTime: '21 мин',
          title: 'Definition of Done для инженера «под ключ»: приёмка истории без QA',
          summary: 'Личный 15-минутный ритуал перед мержем, который заменяет ручное тестирование: сверка критериев приёмки, 5-минутное исследовательское тестирование в браузере (сломай свою фичу сам), проверка миграций, прав, логов и плана отката.',
          risk: '«Тесты зелёные, отдаю в прод» — без 5 минут глазами живого пользователя пропускаются очевидные баги UX, прав и деплоя.',
          shield: 'Компактный чек-лист самостоятельной приёмки (Spec → Auto-gates → 5-min Exploratory → Rollout & Observability).',
          topics: ['5-минутная исследовательская сессия (Exploratory Testing) как привычка', 'Чек-лист приёмки full-stack истории (БД + API + UI + права + откат)', 'Как использовать ИИ-аудитора в роли QA-партнёра до PR', 'Граница: когда всё-таки нужен второй живой человек на ревью'],
          references: [
            'Elisabeth Hendrickson — Explore It! (Exploratory Testing)',
            'Atul Gawande — The Checklist Manifesto'
          ]
        },
        {
          id: '38-capstone-verification-blueprint',
          number: '38',
          category: 'CI/CD и культура качества',
          level: 'Staff+ · Capstone',
          readTime: '26 мин',
          title: 'Финальный практикум: проектируем контур верификации для 5 реальных фич',
          summary: 'Собираем всю систему курса в 5 сквозных разборах (биллинг/списание, каталог и поиск, Kafka-консьюмер с Outbox, сложная B2B-форма на фронте, корпоративный RAG-поиск): выбираем риски, слои тестов, бюджет CI и защиту от халтуры ИИ.',
          risk: 'Знать отдельные инструменты (Playwright, Testcontainers, k6), но каждый раз перебарщивать или недотестировать в реальной задаче.',
          shield: 'Воспроизводимый шаблон Verification Blueprint, который заполняется за 10 минут на старте любой истории.',
          topics: ['Кейс 1: Идемпотентный платёж и возврат', 'Кейс 2: Каталог с фильтрами, миграцией и OpenAPI', 'Кейс 3: Асинхронный Kafka-консьюмер + Outbox', 'Кейс 4: Сложная B2B-форма с Optimistic UI', 'Кейс 5: AI-ассистент с RAG и правами доступа (ACL)'],
          references: [
            'Все ключевые первоисточники Модулей 01–07'
          ]
        }
      ]
    }
  ]
};
