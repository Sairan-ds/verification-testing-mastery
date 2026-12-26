window.QA_LESSONS['01-verification-mindset-ai-era'] = {
  lead: 'Кодинг-агенты умеют за минуту набить 90% покрытия строками кода, но продакшен всё равно падает на реальных транзакциях, гонках и сломанных контрактах. Разбираем физику качества, четыре столпа ценности теста и то, как инженеру «под ключ» заменить ручной QA без ложной уверенности.',
  html: `
    <section class="lesson-section">
      <h2 id="ai-paradox">Главный парадокс качества в 2026 году</h2>
      <p>Ещё пять лет назад главным узким местом разработки была скорость написания кода. Сегодня бэкенд-инженер с кодинг-агентом закрывает за день то, на что раньше уходила неделя: хендлеры на Go, миграцию PostgreSQL, экран во фронтенде и пачку тестов вдогонку. Но вместе со скоростью выросла новая проблема: <strong>объём кода в репозитории растёт в 3–5 раз быстрее, чем способность человека удерживать все его связи в голове</strong>.</p>
      <p>Отдельные QA-отделы с ручным прокликиванием таблиц в Excel физически не успевают за таким темпом релизов. Ответственность за качество переходит к самому инженеру, который ведёт историю от идеи до продакшена. При этом наивная ставка «попрошу ИИ дописать тесты до 90% coverage» почти всегда заканчивается одинаково: CI сияет зелёным, а через час после выкатки пользователи ловят двойное списание, пустой экран при ошибке API или утечку чужих данных.</p>
      <p>Причина простая: <strong>тест — это не доказательство, что строчки выполнились. Тест — это независимый эксперимент, который обязан упасть при поломке бизнес-инварианта.</strong></p>

      <div class="widget-card" id="verificationLoopWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Контур верификации инженера «под ключ»</div>
            <div class="widget-subtitle">Кликните по любому слою (или выберите клавишей Enter), чтобы увидеть цену ошибки и что именно он ловит</div>
          </div>
          <span class="badge badge-cobalt">Spec → CI → Prod</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть слоёв верификации от спецификации и типов до мониторинга в продакшене">
              <defs>
                <marker id="qa01Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДО МЕРЖА (ДЕШЁВЫЕ И БЫСТРЫЕ БАРЬЕРЫ)</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СБОРКА, АУДИТ И ПРОДАКШЕН</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa01Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa01Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa01Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa01Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa01Arrow)" />
              </g>

              <g class="svg-node active" data-node="spec" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Спека и риски</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">цена бага: ~1× (5 мин)</text>
              </g>

              <g class="svg-node" data-node="static" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Типы и контракты</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">Go / TS / oasdiff / buf</text>
              </g>

              <g class="svg-node" data-node="integration" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Unit (ядро) + Integration (реальные БД/Kafka)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">Testcontainers · -race · MSW · ~1–3 мин</text>
              </g>

              <g class="svg-node" data-node="e2e" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Тонкий E2E</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">Playwright · 8–15 путей</text>
              </g>

              <g class="svg-node" data-node="audit" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Независимый аудит</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">2-й агент + 5 мин руками</text>
              </g>

              <g class="svg-node" data-node="prod" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Canary, фича-флаги и Observability</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">цена бага в проде: 50–100× · быстрый откат</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="loopInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="four-pillars">Четыре столпа ценности теста (и почему один из них нельзя обнулять)</h2>
      <p>Владимир Хориков в книге <em>Unit Testing Principles, Practices, and Patterns</em> свёл качество любого автоматического теста к четырём параметрам. Для работы с ИИ эта модель подходит идеально, потому что сразу показывает, почему 80% автоматически сгенерированных тестов бесполезны:</p>
      <ol>
        <li><strong>Защита от регрессий (Protection against regressions):</strong> вероятность, что тест поймает реальный баг, если бизнес-логика или интеграция сломаются. Чем больше реального кода и критических путей покрыто без поддельных моков, тем выше оценка.</li>
        <li><strong>Устойчивость к рефакторингу (Resistance to refactoring):</strong> способность теста оставаться зелёным, когда вы переписываете внутреннюю реализацию без изменения наблюдаемого поведения. Хрупкие тесты, проверяющие порядок вызова приватных методов или внутренний SQL-текст, дают ложные срабатывания (false positives) и отбивают желание чистить код.</li>
        <li><strong>Быстрая обратная связь (Fast feedback):</strong> насколько быстро тест даёт сигнал. Тест за 200 мс запускают на каждом сохранении; набор на 35 минут откладывают «на потом».</li>
        <li><strong>Простота поддержки (Maintainability):</strong> сколько минут нужно, чтобы прочитать тест, понять, какой бизнес-сценарий он проверяет, и починить его после законного изменения требований.</li>
      </ol>

      <div class="callout callout-accent">
        <div class="callout-title">Формула умножения, а не сложения</div>
        <p>Ценность теста — это <strong>произведение</strong> всех четырёх осей, а не сумма. Если тест бежит за 1 миллисекунду и красиво оформлен, но проверяет мок, который повторяет код (защита от регрессий ≈ 0), его общая ценность равна <strong>нулю</strong>. Точно так же тест, который падает при каждом переименовании вспомогательной функции (устойчивость к рефакторингу ≈ 0), превращается в отрицательную ценность — вы тратите время на его починку вместо продукта.</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Тип проверки</th>
              <th>Защита от регрессий</th>
              <th>Стойкость к рефакторингу</th>
              <th>Скорость</th>
              <th>Главная слепая зона</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Мокированный unit-тест</strong></td>
              <td class="mono">Низкая (часто 0)</td>
              <td class="mono">Низкая (ломается от рефакторинга)</td>
              <td class="mono">~1 мс</td>
              <td>SQL, транзакции, сериализация, гонки, права доступа, баги мока.</td>
            </tr>
            <tr>
              <td><strong>Чистый unit (ядро без I/O)</strong></td>
              <td class="mono">Высокая для формул и правил</td>
              <td class="mono">Очень высокая</td>
              <td class="mono">~1–5 мс</td>
              <td>Не проверяет стыки с БД, сетью и сериализатором.</td>
            </tr>
            <tr>
              <td><strong>Integration (Testcontainers / MSW)</strong></td>
              <td class="mono">Очень высокая</td>
              <td class="mono">Высокая (проверка через API/БД)</td>
              <td class="mono">~50–500 мс</td>
              <td>Не видит вёрстку, браузерные события и прокси-инфраструктуру.</td>
            </tr>
            <tr>
              <td><strong>E2E (Playwright, 10 путей)</strong></td>
              <td class="mono">Максимальная на стыке</td>
              <td class="mono">Высокая (если локаторы по ролям)</td>
              <td class="mono">~5–20 с на тест</td>
              <td>Медленно для перебора 50 граничных случаев; риск флейков.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="false-confidence-lab">Лаборатория: калькулятор ложной уверенности</h2>
      <p>Две команды показывают в отчёте одинаковые <strong>85% line coverage</strong>, но одна спит спокойно, а вторая каждый четверг откатывает релиз. Выберите готовый профиль тестового набора или подвигайте ползунки: модель посчитает <em>реальную вероятность поймать критический баг до прода</em>, уровень хрупкости при рефакторинге и ожидаемый процент флейков в CI.</p>

      <div class="widget-card" id="confidenceCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор «Coverage против реальной защиты прода»</div>
            <div class="widget-subtitle">Как доля моков, реальные интеграционные проверки и независимость от ИИ-автора меняют риск инцидента</div>
          </div>
          <span class="badge badge-accent">Quality Signal Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="qaPresets">
            <button type="button" class="preset-btn active" data-preset="ai-slop">90% coverage от ИИ на моках</button>
            <button type="button" class="preset-btn" data-preset="e2e-cone">Мороженое из 250 E2E</button>
            <button type="button" class="preset-btn" data-preset="balanced">Сбалансированный контур (Трофей)</button>
            <button type="button" class="preset-btn" data-preset="fintech">Финтех Tier-0 (макс. защита)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Заявленный Line Coverage в отчёте</span>
                <span class="calc-field-val" id="covVal">88%</span>
              </span>
              <input type="range" id="covInput" min="15" max="98" step="1" value="88" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля тестов, завязанных на моки внутренних слоёв (БД/репо)</span>
                <span class="calc-field-val" id="mockVal">80%</span>
              </span>
              <input type="range" id="mockInput" min="0" max="95" step="5" value="80" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля реальных интеграционных + контрактных проверок</span>
                <span class="calc-field-val" id="integVal">15%</span>
              </span>
              <input type="range" id="integInput" min="0" max="85" step="5" value="15" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Число тяжёлых E2E-тестов в каждом PR</span>
                <span class="calc-field-val" id="e2eVal">5</span>
              </span>
              <input type="range" id="e2eInput" min="0" max="250" step="5" value="5" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="specFirstToggle" />
              <span>Тесты пишутся по спеке до кода (или независимым агентом)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="raceToggle" />
              <span>Включены <code>-race</code>, проверка прав (IDOR) и контракты API</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Реальный шанс поймать баг</div>
              <div class="metric-value" id="realCatchVal">31%</div>
              <div class="metric-hint" id="realCatchHint">Огромный разрыв с цифрой coverage</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время CI-гейта на PR</div>
              <div class="metric-value" id="ciTimeVal">3.2 мин</div>
              <div class="metric-hint" id="ciTimeHint">Удобный цикл обратной связи</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Шанс «зелёного» CI без флейка</div>
              <div class="metric-value" id="greenProbVal">93%</div>
              <div class="metric-hint" id="greenProbHint">При 1.5% флейка на E2E-тест</div>
            </div>
          </div>

          <div class="bar-rows" id="qaSignalBars"></div>
          <div class="calc-verdict" id="qaVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-myths">Четыре мифа о замене QA с помощью ИИ</h2>
      <p>Когда команда решает отказаться от отдельного QA-этапа и переложить проверку на разработчиков с агентами, она почти всегда наступает на одни и те же грабли. Раскройте каждый пункт, чтобы заранее встроить предохранитель в процесс.</p>

      <div class="accordion-list" id="qaMythsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Миф 1. «Агент написал 15 тестов сразу после фичи — значит, всё проверено»</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Когда один и тот же агент в одной сессии сначала пишет код, а затем получает просьбу «допиши тесты», он опирается на свой же код как на источник истины. Если он забыл проверку <code>currency == account.Currency</code> или перепутал <code>&lt;</code> и <code>&lt;=</code> на границе тарифа, он заботливо напишет тест, который закрепит именно это ошибочное поведение. Лечится разделением: критерии и тест-матрица формируются из требований <em>до кода</em>, либо проверяются отдельным агентом-аудитором с чистым контекстом.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Миф 2. «У нас 100% unit-тестов на моках — зачем поднимать Docker с Postgres?»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Мок базы данных тестирует ваши фантазии о том, как работает PostgreSQL, а не сам PostgreSQL. Он никогда не поймает несовместимость типов, нарушение <code>UNIQUE</code>, забытый <code>ON CONFLICT</code>, блокировку строк при конкурентном <code>UPDATE</code> или сломанную миграцию. Сегодня один контейнер Testcontainers стартует за 2 секунды и обслуживает сотни параллельных тестов — экономить на этом нет никакого смысла.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Миф 3. «Перенесём все 300 ручных тест-кейсов QA в Playwright — и победим»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Триста браузерных E2E-тестов будут выполняться 30–50 минут, съедать десятки гигабайт CI-раннеров и ломаться на каждом редизайне. Даже при 1% флейков на тест прогон из 300 тестов пройдёт с первой попытки лишь с вероятностью <code>0.99³⁰⁰ ≈ 4.9%</code>. В Playwright держат 8–15 главных пользовательских путей (деньги, логин, ключевая форма), а все комбинации валидаций, ошибок и прав спускают в Vitest + MSW и Go-интеграцию.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Миф 4. «Автотесты полностью заменяют взгляд глазами пользователя»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Автотест проверяет только то, о чём вы уже догадались спросить (<em>checking</em>). Он не заметит, что новая модалка перекрывает важную подсказку, что текст ошибки звучит грубо, а загрузка страницы психологически ощущается рваной. Поэтому у сильного инженера «под ключ» перед мержем всегда есть 5-минутное исследовательское тестирование руками на превью-стенде: попытаться сломать собственную фичу как нетерпеливый клиент.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ownership-levels">Как проверяют задачу на уровнях Middle, Senior и Staff+</h2>
      <p>Представьте типовую full-stack историю: <em>«Добавить промокоды на скидку с лимитом использований на пользователя и отображением скидки в чекауте»</em>. Переключите вкладки ниже, чтобы увидеть разницу в глубине верификации.</p>

      <div class="widget-card" id="qaLevelsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Одна история «под ключ» — три уровня верификации</div>
            <div class="widget-subtitle">Что именно проверяет инженер до того, как нажать Merge</div>
          </div>
          <span class="badge badge-violet">L4 → L5 → L6</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="l4">Middle (L4)</button>
            <button type="button" class="tab-btn" data-tab="l5">Senior (L5)</button>
            <button type="button" class="tab-btn" data-tab="l6">Product-Minded Staff+ (L6)</button>
          </div>

          <div class="tab-panel active" data-panel="l4">
            <p><strong>Действия:</strong> просит ИИ реализовать промокод на бэке и поле ввода во фронте, дописывает 4 unit-теста на моке репозитория («валидный код даёт -10%», «неизвестный код даёт ошибку»), один раз вводит промокод руками на localhost и открывает PR.</p>
            <p><strong>Что улетает в прод:</strong> два параллельных запроса с одного аккаунта применяют одноразовый промокод дважды; скидка 100% даёт отрицательную сумму с доставкой; при 500-й ошибке от бэка кнопка «Применить» навсегда остаётся в состоянии <code>disabled</code>.</p>
          </div>

          <div class="tab-panel" data-panel="l5">
            <p><strong>Действия:</strong> до кода выписывает 8 граничных случаев (истёкший срок, регистр символов, лимит = 1, сумма заказа меньше минимума, отмена заказа с возвратом лимита). Покрывает расчёт скидки чистым unit-тестом, а применение промокода — интеграционным тестом на реальном Postgres с барьером из 10 параллельных горутин. На фронте проверяет через MSW состояния ошибки 422/500 и добавляет 1 путь в Playwright.</p>
            <p><strong>Результат:</strong> главные денежные и UX-баги пойманы ещё до PR.</p>
          </div>

          <div class="tab-panel" data-panel="l6">
            <p><strong>Действия:</strong> делает всё из уровня Senior, плюс проектирует защитный контур целиком: проверяет OpenAPI-дифф (что старый мобильный клиент не упадёт без нового поля <code>discount_cents</code>), прогоняет независимого агента-аудитора на IDOR и абуз (перебор кодов → rate limit), раскатывает за фича-флагом и закладывает алерт на аномальный рост доли скидок в выручке, чтобы поймать утечку промокода в первые 10 минут прода.</p>
            <p><strong>Главное отличие:</strong> защищает не только код, но и бизнес-метрику после релиза.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>В каждом вопросе выберите инженерное решение, которое даёт реальную защиту продакшена, а не красивую цифру в отчёте.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: «Тест на мутанта руками» в своём репозитории</div>
        <p>Откройте последний крупный PR в своём проекте (особенно если тесты помогал писать ИИ). Выберите в бизнес-логике <strong>три критических условия</strong>: проверку прав доступа, граничное неравенство (<code>&gt;=</code> → <code>&gt;</code>) или обработку ошибки. Временно сломайте каждое по очереди и запустите локальный тест-сьют. Запишите в заметки, сколько из трёх намеренных багов реально уронили тесты, а сколько прошли «зелёными» — это и есть ваша реальная точка роста.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Vladimir Khorikov — «Unit Testing Principles, Practices, and Patterns» (Manning, 2020), главы 1–5</strong> — лучшая книга о том, почему одни тесты защищают от регрессий годами, а другие тормозят разработку.</li>
        <li><strong>Titus Winters, Tom Manshreck, Hyrum Wright — «Software Engineering at Google», глава 11 (Testing Overview)</strong> — опыт Google по балансу размеров тестов, борьбе с флейками и отказу от фетиша покрытия.</li>
        <li><strong>Kent C. Dodds — «Write tests. Not too many. Mostly integration.»</strong> — короткое эссе, объясняющее переход от классической пирамиды к Testing Trophy.</li>
        <li><strong>Martin Fowler — «The Practical Test Pyramid» &amp; «Test Coverage»</strong> — трезвый взгляд на то, что именно показывает и скрывает процент покрытия.</li>
      </ul>
    </section>
  `,
  mount(rootEl, helpers) {
    function pluralRu(n, forms) {
      const abs = Math.abs(Math.round(n)) % 100;
      const last = abs % 10;
      if (abs > 10 && abs < 20) return forms[2];
      if (last > 1 && last < 5) return forms[1];
      if (last === 1) return forms[0];
      return forms[2];
    }

    /* 1. Interactive Verification Loop Diagram */
    const loopNodes = {
      spec: {
        title: '1. Спецификация, инварианты и карта рисков',
        badge: 'Самый дешёвый барьер · 5–10 мин',
        desc: 'Самые дорогие баги — не опечатки в коде, а неправильно понятые требования и забытые граничные случаи. До запуска кодинг-агента вы фиксируете 5–10 бизнес-инвариантов (что никогда не должно нарушаться) и граничные сценарии.',
        leftLabel: 'Что ловит этот слой',
        leftVal: 'Логические противоречия в ТЗ, неучтённые роли пользователей, дыры в правах доступа и лишний скоуп до написания первой строчки кода.',
        rightLabel: 'Если пропустить',
        rightVal: 'Агент идеально реализует неверную модель и напишет к ней безупречные зелёные тесты — ошибку найдут только клиенты.'
      },
      static: {
        title: '2. Типы, линтеры и проверка контрактов (Go / TS / oasdiff / buf)',
        badge: 'Мгновенно · < 15 сек',
        desc: 'Строгая типизация Go и TypeScript, генерация клиента из OpenAPI/Protobuf и автоматический diff схем (oasdiff, buf breaking) отсекают целые классы ошибок ещё до запуска любых тестов.',
        leftLabel: 'Что ловит этот слой',
        leftVal: 'Несовместимые изменения API, опечатки в полях JSON, необработанные ошибки в Go, небезопасные паттерны (gosec, Semgrep).',
        rightLabel: 'Слепая зона',
        rightVal: 'Компилятор не знает бизнес-правил: списать деньги дважды или отдать чужой заказ — вполне валидно с точки зрения типов.'
      },
      integration: {
        title: '3. Чистые Unit + Integration на реальных зависимостях',
        badge: 'Главный рабочий слой · 1–3 мин',
        desc: 'Сложные формулы и конечные автоматы проверяем быстрыми unit-тестами без I/O. Всё, что касается БД, транзакций, Kafka, роутера и клиентского стейта — интеграционными тестами через Testcontainers, -race и MSW.',
        leftLabel: 'Почему это ядро вместо QA',
        leftVal: 'Ловит ~70–80% реальных дефектов: SQL-ошибки, гонки параллельных UPDATE, кривые коды HTTP, сломанные состояния Loading/Error во фронте.',
        rightLabel: 'Чего не делать',
        rightVal: 'Не заменять реальный Postgres моком go-sqlmock и не мокать внутренние сервисы — это создаёт хрупкую имитацию.'
      },
      e2e: {
        title: '4. Тонкий E2E-контур на Playwright (8–15 путей)',
        badge: 'Стык всего стека · 2–4 мин в CI',
        desc: 'Реальный браузер проходит только самые важные пользовательские маршруты (вход, главная форма, оплата, ключевой B2B-сценарий). Все комбинации валидаций и редких ошибок остаются в более быстрых слоях.',
        leftLabel: 'Что ловит только E2E',
        leftVal: 'Сломанную склейку фронта с бэком, CORS/cookies, перекрытый CSS-элемент, неработающий бандл или регрессию навигации.',
        rightLabel: 'Главное правило',
        rightVal: 'Жёсткий лимит на объём и время (до 3–5 мин с шардированием) плюс нулевая терпимость к флейкам.'
      },
      audit: {
        title: '5. Независимый аудит (2-й агент + 5 минут руками)',
        badge: 'Защита от «замыленного глаза»',
        desc: 'Перед мержем код и тесты проверяет независимый ревьюер (человек или второй агент в чистом контексте без истории написания), а вы 5 минут пробуете сломать свою фичу руками на стенде.',
        leftLabel: 'Зачем нужен второй контекст',
        leftVal: 'Автор (человек или агент) склонен не замечать собственные ложные допущения. Чистый аудит быстро находит подгонку тестов и IDOR.',
        rightLabel: 'Что делать руками за 5 мин',
        rightVal: 'Двойной клик, пустые/длинные строки, узкий экран, медленная сеть (Throttling) и проверка чужого ID в URL.'
      },
      prod: {
        title: '6. Безопасная выкатка: фича-флаги, Canary и Observability',
        badge: 'Страховка в реальном мире',
        desc: 'Никакие тесты не воспроизводят 100% хаоса продакшена. Фича-флаги, раскатка на 5% трафика, бизнес-метрики и быстрый откат ограничивают радиус поражения, если баг всё-таки прошёл.',
        leftLabel: 'Что смотреть в первые 15 мин',
        leftVal: '5xx/4xx, p99 latency, ошибки консьюмеров и главную бизнес-метрику (создания заказов, оплаты, клики по новой кнопке).',
        rightLabel: 'Замыкание петли',
        rightVal: 'Любой баг из прода обязан вернуться в репозиторий в виде нового регрессионного теста до или сразу после хотфикса.'
      }
    };

    const inspectorEl = rootEl.querySelector('#loopInspector');
    const svgNodes = rootEl.querySelectorAll('#verificationLoopWidget .svg-node');

    function selectLoopNode(key) {
      const d = loopNodes[key] || loopNodes.spec;
      svgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      inspectorEl.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${d.title}</div>
          <span class="badge badge-accent">${d.badge}</span>
        </div>
        <p style="margin: 0;">${d.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label">${d.leftLabel}</div>
            <div>${d.leftVal}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label">${d.rightLabel}</div>
            <div>${d.rightVal}</div>
          </div>
        </div>
      `;
    }

    svgNodes.forEach((n) => {
      n.addEventListener('click', () => selectLoopNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectLoopNode(n.dataset.node);
        }
      });
    });
    selectLoopNode('spec');

    /* 2. Interactive False Confidence Calculator */
    const presets = {
      'ai-slop': { cov: 88, mock: 80, integ: 15, e2e: 5, specFirst: false, race: false },
      'e2e-cone': { cov: 65, mock: 40, integ: 15, e2e: 220, specFirst: false, race: false },
      balanced: { cov: 78, mock: 20, integ: 55, e2e: 15, specFirst: true, race: true },
      fintech: { cov: 86, mock: 10, integ: 70, e2e: 20, specFirst: true, race: true }
    };

    const covInput = rootEl.querySelector('#covInput');
    const mockInput = rootEl.querySelector('#mockInput');
    const integInput = rootEl.querySelector('#integInput');
    const e2eInput = rootEl.querySelector('#e2eInput');
    const specFirstToggle = rootEl.querySelector('#specFirstToggle');
    const raceToggle = rootEl.querySelector('#raceToggle');

    const covVal = rootEl.querySelector('#covVal');
    const mockVal = rootEl.querySelector('#mockVal');
    const integVal = rootEl.querySelector('#integVal');
    const e2eVal = rootEl.querySelector('#e2eVal');

    const realCatchVal = rootEl.querySelector('#realCatchVal');
    const realCatchHint = rootEl.querySelector('#realCatchHint');
    const ciTimeVal = rootEl.querySelector('#ciTimeVal');
    const ciTimeHint = rootEl.querySelector('#ciTimeHint');
    const greenProbVal = rootEl.querySelector('#greenProbVal');
    const greenProbHint = rootEl.querySelector('#greenProbHint');
    const barsEl = rootEl.querySelector('#qaSignalBars');
    const verdictEl = rootEl.querySelector('#qaVerdict');
    const presetBtns = rootEl.querySelectorAll('#qaPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const cov = Number(covInput.value);
      const mockPct = Number(mockInput.value);
      const integPct = Number(integInput.value);
      const e2eCount = Number(e2eInput.value);
      const specFirst = specFirstToggle.checked;
      const hasRaceAndSec = raceToggle.checked;

      covVal.textContent = `${cov}%`;
      mockVal.textContent = `${mockPct}%`;
      integVal.textContent = `${integPct}%`;
      e2eVal.textContent = `${e2eCount} ${pluralRu(e2eCount, ['тест', 'теста', 'тестов'])}`;

      // Effective bug catch probability (0..96)
      const effectiveCoverageBase = cov * (1 - (mockPct / 100) * 0.68);
      const integBoost = integPct * 0.42;
      const e2eBoost = e2eCount > 0 ? Math.min(14, 4 + Math.log2(e2eCount + 1) * 2.2) : 0;
      const specBonus = specFirst ? 12 : -6;
      const raceBonus = hasRaceAndSec ? 10 : -4;
      const realCatch = clamp(Math.round(effectiveCoverageBase * 0.52 + integBoost + e2eBoost + specBonus + raceBonus), 8, 96);

      // Refactoring resilience (0..96)
      const resilience = clamp(
        Math.round(92 - mockPct * 0.78 + (specFirst ? 6 : -4) - Math.max(0, e2eCount - 40) * 0.12),
        10,
        96
      );

      // CI pipeline time estimate in minutes (assuming 4 parallel workers for E2E)
      const baseMin = 0.8 + (integPct / 100) * 2.4 + (hasRaceAndSec ? 0.9 : 0);
      const e2eMin = (e2eCount * 14) / 60 / 4; // ~14s per E2E across 4 shards
      const ciMin = Math.max(0.7, baseMin + e2eMin);

      // Flake-free green run probability: 1.5% flake per E2E (lower when balanced & small)
      const perTestFlake = e2eCount > 40 ? 0.018 : 0.012;
      const greenProb = clamp(Math.round(Math.pow(1 - perTestFlake, e2eCount) * 100), 2, 100);

      // Speed score (0..100)
      const speedScore = clamp(Math.round(100 - Math.max(0, ciMin - 3) * 4.5), 8, 98);

      const gap = cov - realCatch;
      realCatchVal.textContent = `${realCatch}%`;
      realCatchHint.textContent =
        gap >= 30
          ? `Иллюзия качества: на ${gap} п.п. ниже coverage`
          : realCatch >= 75
          ? 'Высокая реальная защита продакшена'
          : 'Средний уровень — есть заметные слепые зоны';

      ciTimeVal.textContent = `${ciMin.toFixed(1)} мин`;
      ciTimeHint.textContent =
        ciMin <= 6
          ? 'Быстрый гейт: команда запускает охотно'
          : ciMin <= 14
          ? 'Терпимо, но стоит шардировать E2E'
          : 'Слишком долго: PR будут копиться в очереди';

      greenProbVal.textContent = `${greenProb}%`;
      greenProbHint.textContent =
        greenProb >= 85
          ? 'Надёжный сигнал CI'
          : greenProb >= 55
          ? 'Частые перезапуски Rerun в PR'
          : 'Хронические флейки: доверие к CI потеряно';

      const rows = [
        { label: 'Защита от регрессий', val: realCatch, note: `${realCatch}/100` },
        { label: 'Стойкость рефакторинга', val: resilience, note: `${resilience}/100` },
        { label: 'Скорость CI-сигнала', val: speedScore, note: `${ciMin.toFixed(1)} мин` },
        { label: 'Стабильность прогона', val: greenProb, note: `${greenProb}% без флейка` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 70 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${r.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${r.val}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
            </div>
          `;
        })
        .join('');

      let verdict = '';
      if (mockPct >= 65 && integPct <= 25) {
        verdict = `<strong>Ложная уверенность:</strong> отчёт рисует ${cov}% покрытия, но из-за ${mockPct}% внутренних моков реальный шанс поймать продакшен-баг лишь ~${realCatch}%. Срежьте моки БД/репозиториев и переведите ключевые потоки на Testcontainers/MSW.`;
      } else if (e2eCount >= 80) {
        verdict = `<strong>Перекос в E2E («мороженое»):</strong> ${e2eCount} ${pluralRu(e2eCount, ['браузерный тест', 'браузерных теста', 'браузерных тестов'])} разгоняют CI до ${ciMin.toFixed(1)} мин и роняют стабильность до ${greenProb}%. Оставьте 10–20 главных путей в Playwright, а остальное спустите в интеграционные тесты.`;
      } else if (realCatch >= 75 && speedScore >= 65 && greenProb >= 75) {
        verdict = `<strong>Сильный боевой контур:</strong> высокая реальная защита (~${realCatch}%), быстрый CI (${ciMin.toFixed(1)} мин) и низкий риск флейков (${greenProb}%). Такой набор позволяет уверенно выпускать истории без отдельного ручного QA.`;
      } else {
        verdict = `<strong>Рабочий, но неполный контур:</strong> защита ~${realCatch}%. Максимальный прирост надёжности без замедления CI сейчас дадут ${!specFirst ? 'принцип «спека и тесты до кода»' : !hasRaceAndSec ? 'включение -race, контрактов API и проверок IDOR' : 'увеличение доли реальных интеграционных тестов с БД'}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [covInput, mockInput, integInput, e2eInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [specFirstToggle, raceToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        covInput.value = p.cov;
        mockInput.value = p.mock;
        integInput.value = p.integ;
        e2eInput.value = p.e2e;
        specFirstToggle.checked = p.specFirst;
        raceToggle.checked = p.race;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Accordion */
    rootEl.querySelectorAll('#qaMythsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 4. Tabs (L4 / L5 / L6) */
    const tabBtns = rootEl.querySelectorAll('#qaLevelsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#qaLevelsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 5. Quiz (6 scenario questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы попросили ИИ-агента реализовать расчёт комиссий и сразу дописать тесты. Отчёт показывает 94% line coverage, все 18 тестов зелёные. Какой самый быстрый способ проверить, не «пустышки» ли это?',
        options: [
          'Проверить, чтобы все 18 тестов выполнялись быстрее 50 мс.',
          'Намеренно сломать 2–3 ключевых условия в бизнес-логике (например, поменять знак неравенства или обнулить комиссию) и посмотреть, упадут ли тесты.',
          'Поднять требование line coverage в CI с 94% до 100%.',
          'Перевести все тесты на снапшоты вывода функций.'
        ],
        answer: 1,
        explanation: 'Ручной мутационный тест за минуту выявляет тавтологии и пустые ассерты. Если поломка критического условия оставляет сьют зелёным, покрытие не защищает прод.'
      },
      {
        q: '2. Согласно модели четырёх столпов Хорикова, что произойдёт с ценностью теста, если он проверяет вызов трёх приватных методов через строгие моки и падает при каждом рефакторинге без изменения поведения API?',
        options: [
          'Ценность останется высокой, потому что тест запускается за 1 миллисекунду.',
          'Ценность вырастет, так как тест документирует внутреннюю структуру класса.',
          'Это нормально для Go-сервисов — достаточно обновлять моки в каждом PR.',
          'Общая ценность падает почти до нуля (или в минус): нулевая стойкость к рефакторингу превращает тест в источник ложных срабатываний.'
        ],
        answer: 3,
        explanation: 'Ценность теста — произведение четырёх осей. Хрупкие тесты, привязанные к внутренней реализации, замедляют рефакторинг и приучают команду чинить тесты вслепую.'
      },
      {
        q: '3. Сервис на Go принимает платежи с <code>Idempotency-Key</code> и пишет проводки в PostgreSQL. Какой слой верификации даст максимальную реальную защиту от двойного списания?',
        options: [
          'Интеграционный тест против реального PostgreSQL (Testcontainers) с параллельным запуском 10–20 горутин на один ключ и флагом <code>-race</code>.',
          'Unit-тест с <code>go-sqlmock</code>, проверяющий, что SQL-строка содержит слово <code>INSERT</code>.',
          'Скриншот-тест кнопки «Оплатить» в Playwright.',
          'Ручная проверка одного успешного платежа на локальной машине.'
        ],
        answer: 0,
        explanation: 'Двойное списание рождается на стыке конкурентности и ограничений БД (уникальные индексы, блокировки, изоляция). Ни мок SQL, ни одиночный ручной клик его не воспроизведут.'
      },
      {
        q: '4. Команда закрывает QA-отдел и решает перенести все 250 ручных регрессионных кейсов в браузерный Playwright на каждый PR. Какой побочный эффект проявится первым?',
        options: [
          'Playwright перестанет поддерживать Chrome и Firefox.',
          'В бэкенде исчезнет необходимость писать миграции БД.',
          'CI растянется на 30–50 минут, а при 1–2% флейка на тест почти каждый PR придётся перезапускать вслепую.',
          'Пропадёт необходимость в проверке контрактов OpenAPI.'
        ],
        answer: 2,
        explanation: 'Даже при 1.5% флейка на тест вероятность зелёного прогона из 250 тестов с первой попытки — около 2%. В E2E держат 8–15 критических путей, а комбинации спускают ниже.'
      },
      {
        q: '5. Почему при работе с кодинг-агентом паттерн «сначала критерии и падающие тесты (или независимый агент-аудитор), потом код» работает намного надёжнее, чем «напиши код и допиши к нему тесты»?',
        options: [
          'Потому что независимая спецификация не даёт агенту подогнать ожидаемый результат теста под собственный баг в реализации.',
          'Потому что ИИ технически не умеет читать уже написанный код.',
          'Потому что тесты, написанные заранее, работают в 10 раз быстрее в CPU.',
          'Потому что это отменяет необходимость в CI и код-ревью.'
        ],
        answer: 0,
        explanation: 'Когда агент пишет тест глядя в собственную реализацию, он разделяет её же слепые зоны. Независимые критерии или второй агент в чистом контексте разрывают эту связку.'
      },
      {
        q: '6. Все автотесты по новой B2B-форме зелёные. Зачем инженеру «под ключ» тратить 5 минут перед мержем на ручное исследовательское тестирование в браузере?',
        options: [
          'Чтобы вручную перепроверить все 150 кейсов, которые уже прошли в Vitest.',
          'Чтобы сгенерировать новый отчёт о покрытии строк кода.',
          'Чтобы заменить собой мониторинг и алерты в продакшене.',
          'Чтобы поймать то, о чём не догадались спросить автотесты: визуальные наложения, неловкий UX, зависший фокус или странное поведение при двойном клике.'
        ],
        answer: 3,
        explanation: 'Автотесты проверяют известные ожидания (checking), а короткая исследовательская сессия руками ловит неожиданные сбои восприятия, вёрстки и реального поведения пользователя.'
      }
    ];

    const quizEl = rootEl.querySelector('#lessonQuiz');
    const userAnswers = new Map();

    function renderQuiz() {
      const answeredCount = userAnswers.size;
      let correctCount = 0;
      userAnswers.forEach((chosen, idx) => {
        if (chosen === quizData[idx].answer) correctCount += 1;
      });

      const itemsHTML = quizData
        .map((item, qIdx) => {
          const chosen = userAnswers.has(qIdx) ? userAnswers.get(qIdx) : null;
          const optsHTML = item.options
            .map((opt, oIdx) => {
              let cls = 'quiz-opt';
              if (chosen !== null) {
                if (oIdx === item.answer) cls += ' correct';
                else if (oIdx === chosen) cls += ' wrong';
              }
              return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}" ${chosen !== null ? 'disabled' : ''}>${opt}</button>`;
            })
            .join('');

          const fbVisible = chosen !== null ? 'visible' : '';
          const fbPrefix =
            chosen === item.answer
              ? '<strong style="color: var(--emerald);">Верно.</strong> '
              : '<strong style="color: var(--rose);">Не совсем.</strong> ';

          return `
            <div class="quiz-item">
              <div class="quiz-q">${item.q}</div>
              <div class="quiz-options">${optsHTML}</div>
              <div class="quiz-feedback ${fbVisible}">${chosen !== null ? fbPrefix + item.explanation : ''}</div>
            </div>
          `;
        })
        .join('');

      quizEl.innerHTML = `
        ${itemsHTML}
        <div class="quiz-score-bar">
          <span>Отвечено: ${answeredCount} / ${quizData.length} · Верно: ${correctCount} ${pluralRu(correctCount, ['вопрос', 'вопроса', 'вопросов'])}</span>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить тест</button>
        </div>
      `;

      quizEl.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const qIdx = Number(btn.dataset.q);
          const oIdx = Number(btn.dataset.o);
          if (userAnswers.has(qIdx)) return;
          userAnswers.set(qIdx, oIdx);
          renderQuiz();
        });
      });

      const resetBtn = quizEl.querySelector('#quizResetBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          userAnswers.clear();
          renderQuiz();
        });
      }
    }

    renderQuiz();

    /* 6. Practice Notes button */
    const notesBtn = rootEl.querySelector('#practiceNotesBtn');
    if (notesBtn) {
      notesBtn.addEventListener('click', () => {
        const globalNotesBtn = document.getElementById('notesToggleBtn');
        if (globalNotesBtn) globalNotesBtn.click();
        else if (helpers && helpers.showToast) helpers.showToast('Откройте заметки клавишей N');
      });
    }
  }
};
