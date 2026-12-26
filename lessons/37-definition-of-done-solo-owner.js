window.QA_LESSONS['37-definition-of-done-solo-owner'] = {
  lead: 'Зелёная галочка в CI означает лишь то, что прошли проверки, о которых вы заранее догадались. Разбираем личный 15-минутный Definition of Done для инженера «под ключ»: пятиминутный exploratory в браузере, чек-лист БД/прав/отката, независимый ИИ-аудитор и честную границу, где всё-таки нужен второй живой человек.',
  html: `
    <section class="lesson-section">
      <h2 id="green-ci-is-not-done">Почему зелёный CI — середина пути, а не «готово»</h2>
      <p>В хирургии и авиации пилоты с 20-летним стажем всё равно проходят короткий контрольный список перед взлётом — как показал хирург Атул Гаванде в книге <em>The Checklist Manifesto</em>, короткий список из 7–9 критических пунктов сокращает число предотвратимых осложнений более чем на треть. Причина проста: опытный специалист ошибается не от незнания теории, а от усталости, спешки и «замыленного глаза».</p>
      <p>У full-stack инженера, который закрывает историю от миграции PostgreSQL до экрана во фронте без отдельного QA-отдела, та же уязвимость. Когда вы три часа отлаживали сложную логику и наконец увидели зелёный PR-гейт, мозг кричит: «Ура, жмём Merge!». Именно в эту минуту в прод улетают самые обидные баги: забытый <code>feature flag</code> в продакшен-конфиге, кнопка, перекрытая тостом на узком экране, отсутствие структурного лога с <code>order_id</code> или необратимая миграция без индекса.</p>
      <p><strong>Definition of Done (DoD) инженера «под ключ»</strong> — это короткий повторяемый 15-минутный ритуал, который стоит между зелёным CI и кнопкой Merge, а затем закрывается 15-минутным наблюдением после деплоя.</p>
    </section>

    <section class="lesson-section">
      <h2 id="solo-owner-flow">15-минутный ритуал самостоятельной приёмки истории</h2>
      <p>Вся процедура укладывается в шесть коротких шагов. Первые пять занимают 12–15 минут до слияния PR, шестой проходит сразу после выкатки в продакшен. Кликните по любому этапу, чтобы увидеть точный перечень действий.</p>

      <div class="widget-card" id="dodFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конвейер самостоятельной приёмки без QA-отдела</div>
            <div class="widget-subtitle">Кликните по любому шагу (или нажмите Enter), чтобы увидеть контрольные вопросы и артефакт выхода</div>
          </div>
          <span class="badge badge-cobalt">15 min Pre-Merge + Watch</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Шесть шагов ритуала Definition of Done от сверки спеки до пост-релизного наблюдения">
              <defs>
                <marker id="qa37Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="522" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДО MERGE (15 МИНУТ ЛИЧНОЙ ПРИЁМКИ)</text>

              <rect x="550" y="14" width="216" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="564" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДЕПЛОЙ И ЗАМЫКАНИЕ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="84" x2="198" y2="84" marker-end="url(#qa37Arrow)" />
                <line class="svg-arrow" x1="354" y1="84" x2="376" y2="84" marker-end="url(#qa37Arrow)" />
                <line class="svg-arrow" x1="450" y1="116" x2="450" y2="146" marker-end="url(#qa37Arrow)" />
                <line class="svg-arrow" x1="522" y1="180" x2="564" y2="84" marker-end="url(#qa37Arrow)" />
                <line class="svg-arrow" x1="658" y1="116" x2="658" y2="146" marker-end="url(#qa37Arrow)" />
              </g>

              <g class="svg-node active" data-node="spec" tabindex="0">
                <rect x="28" y="52" width="148" height="64" rx="10" />
                <text class="node-label" x="102" y="80" text-anchor="middle">1. Спека и края</text>
                <text class="node-sub" x="102" y="99" text-anchor="middle">сверка AC · 2 мин</text>
              </g>

              <g class="svg-node" data-node="autogates" tabindex="0">
                <rect x="200" y="52" width="154" height="64" rx="10" />
                <text class="node-label" x="277" y="80" text-anchor="middle">2. Авто-гейты CI</text>
                <text class="node-sub" x="277" y="99" text-anchor="middle">-race · PG · oasdiff</text>
              </g>

              <g class="svg-node" data-node="auditor" tabindex="0">
                <rect x="378" y="52" width="144" height="64" rx="10" />
                <text class="node-label" x="450" y="80" text-anchor="middle">3. ИИ-аудитор</text>
                <text class="node-sub" x="450" y="99" text-anchor="middle">чистый контекст · 3 м</text>
              </g>

              <g class="svg-node" data-node="exploratory" tabindex="0">
                <rect x="28" y="148" width="494" height="64" rx="10" />
                <text class="node-label" x="275" y="176" text-anchor="middle">4. Пятиминутный Exploratory на Preview-стенде руками</text>
                <text class="node-sub" x="275" y="195" text-anchor="middle">двойной клик · чужой ID · 375px · медленная сеть · консоль</text>
              </g>

              <g class="svg-node" data-node="rollout" tabindex="0">
                <rect x="566" y="52" width="184" height="64" rx="10" />
                <text class="node-label" x="658" y="80" text-anchor="middle">5. План отката</text>
                <text class="node-sub" x="658" y="99" text-anchor="middle">флаг · миграция N-1</text>
              </g>

              <g class="svg-node" data-node="watch" tabindex="0">
                <rect x="566" y="148" width="184" height="64" rx="10" />
                <text class="node-label" x="658" y="176" text-anchor="middle">6. Watch 15 мин</text>
                <text class="node-sub" x="658" y="195" text-anchor="middle">5xx · p99 · бизнес-метрика</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="dodFlowInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="exploratory-testing-5min">Пятиминутное исследовательское тестирование по чартерам</h2>
      <p>Элизабет Хендриксон в книге <em>Explore It!</em> разделила тестирование на <strong>checking</strong> (подтверждение известных ожиданий — идеально для автотестов) и <strong>exploring</strong> (активный поиск неожиданностей глазами живого пользователя). Чтобы ручной прогон не превратился в бесцельное кликанье по кнопке «Сохранить», используйте таймбокс на <strong>5 минут по пяти конкретным чартерам</strong>:</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Чартер (1 минута на каждый)</th>
              <th>Что именно сделать на Preview-стенде</th>
              <th>Что ловится чаще всего</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Нетерпеливый клиент</strong></td>
              <td>Включите в DevTools <code>Slow 3G</code>, дважды быстро кликните по кнопке отправки, нажмите «Назад» и обновите страницу в середине запроса.</td>
              <td>Двойные POST-запросы, залипший спиннер, потерянные данные формы, дубли записей.</td>
            </tr>
            <tr>
              <td><strong>2. Неудобные данные</strong></td>
              <td>Введите пустую строку из пробелов, 0, отрицательное число, строку на 200 символов без пробелов, эмодзи и спецсимволы (<code>&lt;script&gt;</code>, <code>'</code>).</td>
              <td>Разъехавшаяся карточка, 500 вместо 422, обрезанный текст, сломанный перенос строк.</td>
            </tr>
            <tr>
              <td><strong>3. Чужие права (IDOR)</strong></td>
              <td>Откройте URL с <code>id</code> объекта другого пользователя или зайдите под ролью без прав редактирования, проверьте DevTools Network на лишние поля в ответе.</td>
              <td>Отсутствие проверки владельца, видимые кнопки действий без прав, утечка лишних полей в JSON.</td>
            </tr>
            <tr>
              <td><strong>4. Узкий экран и клавиатура</strong></td>
              <td>Сузьте окно до <code>375px</code>, переключите тему (light/dark), пройдитесь по форме клавишей <code>Tab</code> и отправьте по <code>Enter</code>.</td>
              <td>Уехавшая за край кнопка, невидимый текст в тёмной теме, недоступная модалка с клавиатуры.</td>
            </tr>
            <tr>
              <td><strong>5. Консоль, сеть и логи</strong></td>
              <td>Откройте вкладки Console и Network: проверьте отсутствие красных ошибок, 404 на ассеты, лишних N+1 запросов и читаемость логов бэкенда с <code>x-request-id</code>.</td>
              <td>Тихие исключения React/Vue, бесконечный цикл <code>useEffect</code>, мусорные 401-ретраи.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-auditor-and-human-boundary">ИИ-аудитор как QA-партнёр и граница, где нужен второй человек</h2>
      <p>Перед открытием PR прогоните готовый <code>git diff origin/main...HEAD</code> через <strong>отдельного агента-аудитора в чистой сессии</strong>, который не видел, как вы писали код. Попросите его выступить не вежливым помощником, а строгим ревьюером безопасности и надёжности:</p>

      <pre><code>Роль: независимый Staff-аудитор и QA-инженер (ты НЕ автор этого кода).
Вход: критерии приёмки задачи + git diff origin/main...HEAD.

Проверь строго 6 пунктов и верни только конкретные дефекты с файлом и строкой:
1. Где в хендлерах или запросах БД нет проверки владельца / роли (IDOR/BOLA)?
2. Какие гонки возможны при 10 параллельных запросах (двойное списание, гонка UPDATE, кэш)?
3. Какие тесты в диффе зеркалят реализацию, мокают свою БД или проверяют только err == nil?
4. Ломает ли дифф обратную совместимость OpenAPI/Protobuf или N-1 rolling deploy с новой миграцией?
5. Что произойдёт во фронтенде при ошибке 422/500, пустом ответе или двойном клике?
6. Есть ли структурный лог/метрика и безопасный способ откатить изменение за 5 минут?</code></pre>

      <p>При всей силе такого аудитора у автономной работы «под ключ» есть <strong>жёсткая граница</strong>. Автономный мерж без второго живого инженера допустим для локальных продуктовых фич среднего и низкого риска, закрытых полным контуром тестов. Но второй живой человек на ревью <strong>обязателен</strong>, когда PR касается хотя бы одной из четырёх зон:</p>
      <ul>
        <li><strong>Деньги, биллинг и учёт остатков:</strong> любая правка формул списания, возвратов, комиссий или идемпотентности.</li>
        <li><strong>Аутентификация, авторизация и PII:</strong> правила JWT/RBAC/ACL, шифрование, экспорт персональных данных.</li>
        <li><strong>Необратимые миграции БД:</strong> удаление/изменение типа колонок, тяжёлые бэкфилы на больших таблицах.</li>
        <li><strong>Публичный внешний контракт:</strong> API для мобильных приложений и внешних партнёров, которые нельзя обновить за один день.</li>
      </ul>

      <p>Чтобы ритуал DoD не держался в голове, его удобно вшить прямо в <code>.github/PULL_REQUEST_TEMPLATE.md</code> — тогда каждый PR автоматически проверяется по одному короткому стандарту:</p>

      <pre><code>## Что меняется и Risk Tier
- Цель и ссылка на задачу:
- Risk Tier: [ ] Tier-2  [ ] Tier-1  [ ] Tier-0 (нужен 2-й живой инженер)

## Чек-лист самостоятельной приёмки (Solo Owner DoD)
- [ ] Сверены все критерии приёмки и граничные случаи (0, пусто, максимум, роли)
- [ ] Пройдены авто-гейты CI (-race, реальный Postgres, oasdiff/buf, MSW, Smoke E2E)
- [ ] Прогнан независимый ИИ-аудитор в чистой сессии по полному git diff
- [ ] Выполнен 5-минутный exploratory на Preview-стенде (3G, двойной клик, IDOR, 375px)
- [ ] Проверена совместимость миграции N-1 и план отката за 5 минут (флаг / revert)
- [ ] Указаны 1 техническая и 1 бизнес-метрика для 15-минутного Watch после деплоя</code></pre>

      <p>Обратите внимание на последнюю строку шаблона: требование заранее назвать одну бизнес-метрику заставляет инженера задуматься о наблюдаемости до деплоя, а не после жалоб пользователей в поддержке.</p>
    </section>

    <section class="lesson-section">
      <h2 id="dod-interactive-checklist">Лаборатория: интерактивный чек-лист DoD и решение Go / Hold</h2>
      <p>Выберите профиль вашего текущего PR и отмечайте реально выполненные пункты. Инструмент покажет процент готовности, число оставшихся критических блокеров, нужен ли второй живой ревьюер и какой режим выкатки безопасен.</p>

      <div class="widget-card" id="dodChecklistWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Аудит готовности PR к мержу (Solo Owner DoD)</div>
            <div class="widget-subtitle">Выберите профиль риска и отметьте пройденные барьеры</div>
          </div>
          <span class="badge badge-accent">Go / Hold Gate</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="dodPresets">
            <button type="button" class="preset-btn active" data-preset="crud-feature">Обычная full-stack фича</button>
            <button type="button" class="preset-btn" data-preset="hotfix-low-risk">Срочный мелкий багфикс</button>
            <button type="button" class="preset-btn" data-preset="billing-tx">Биллинг / списание денег</button>
            <button type="button" class="preset-btn" data-preset="public-api-migration">Миграция БД + публичный API</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Размер диффа PR (изменённых строк кода)</span>
                <span class="calc-field-val" id="diffSizeVal">350 строк</span>
              </span>
              <input type="range" id="diffSizeInput" min="50" max="1500" step="50" value="350" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Критичность затронутой зоны (1 = низкая, 3 = Tier-0)</span>
                <span class="calc-field-val" id="riskTierVal">Tier-1 (средняя)</span>
              </span>
              <input type="range" id="riskTierInput" min="1" max="3" step="1" value="2" />
            </label>
          </div>

          <div class="calc-toggle-row" id="dodChecksGrid">
            <label class="calc-toggle"><input type="checkbox" data-check="ac" checked /><span>Сверены все критерии приёмки и края (0, пусто, макс)</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="integ" checked /><span>Зелёные <code>-race</code> + реальный Postgres / MSW + Smoke E2E</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="contract" /><span>Проверен контракт (<code>oasdiff</code>/<code>buf</code>) и N-1 миграция</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="auditor" /><span>Прогнан независимый ИИ-аудитор в чистом контексте</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="exploratory" /><span>Пройден 5-минутный exploratory руками на Preview-стенде</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="authz" /><span>Проверены права доступа (IDOR / чужой ID / роли)</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="rollback" /><span>Понятен откат за 5 мин (флаг / обратимый DDL)</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="obs" /><span>Добавлены структурные логи / метрика для 15-мин Watch</span></label>
            <label class="calc-toggle"><input type="checkbox" data-check="human" /><span>Получен аппрув второго живого инженера</span></label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Вердикт гейта</div>
              <div class="metric-value" id="dodDecisionVal">HOLD</div>
              <div class="metric-hint" id="dodDecisionHint">Есть незакрытые блокеры</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Критичных блокеров осталось</div>
              <div class="metric-value" id="dodBlockersVal">4</div>
              <div class="metric-hint" id="dodBlockersHint">Обязательно до Merge</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Режим выкатки</div>
              <div class="metric-value" id="dodRolloutVal">Feature Flag</div>
              <div class="metric-hint" id="dodRolloutHint">Безопасный старт</div>
            </div>
          </div>

          <div class="bar-rows" id="dodBars"></div>
          <div class="calc-verdict" id="dodVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="solo-owner-traps">Пять ловушек самостоятельной приёмки</h2>
      <p>Даже опытные Senior-инженеры периодически пропускают простые ошибки, когда работают автономно. Раскройте каждый пункт, чтобы заранее узнать знакомую ситуацию.</p>

      <div class="accordion-list" id="dodTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>1. «Я кликнул happy path на localhost — значит, на проде тоже заработает»</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>На <code>localhost</code> задержка сети 1 мс, кэш пустой, вы залогинены под админом, а переменные окружения взяты из локального <code>.env</code>. На preview-стенде сразу всплывают забытый ключ в Helm-чарте, CORS-заголовок, нехватка прав у обычного пользователя и гонки при реальной задержке API.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>2. «Спросил в том же чате у агента, всё ли ок — он сказал, что багов нет»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Тот же агент в той же истории диалога склонен подтверждать собственные решения (confirmation bias). Для реального эффекта открывайте чистую сессию без истории рассуждений автора и подавайте только исходные требования плюс <code>git diff</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>3. «Миграция прошла на пустой базе в тесте, значит безопасна»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>На пустой таблице <code>ALTER TABLE orders ADD COLUMN ...</code> или <code>CREATE INDEX</code> без <code>CONCURRENTLY</code> выполняется за 2 мс. На боевой таблице с 15 миллионами строк та же команда берёт <code>ACCESS EXCLUSIVE</code> блокировку и останавливает запись в сервис на минуты. Всегда проверяйте DDL на непустой базе и режим блокировки.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>4. «Залью в пятницу в 18:30 и сразу закрою ноутбук»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Владелец задачи «под ключ» отвечает не за нажатие кнопки Merge, а за 15 минут здоровой работы сервиса после деплоя. Если нет сил и времени посмотреть графики 5xx, p99 и бизнес-метрику после выкатки — перенесите релиз на утро.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>5. «PR на 1 400 строк, потому что агент быстро всё написал»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Кодинг-агент легко выдаёт 1 400 строк за один проход, но человек физически не способен внимательно проаудировать такой объём за 15 минут. Дробите большую фичу на 2–3 вертикальных PR по 200–400 строк (схема и бэк за флагом → UI → включение флага) — качество проверки вырастает кратно.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите решение, которое соответствует стандарту инженера-владельца качества.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: соберите свой PR-шаблон DoD</div>
        <p>Откройте заметки и напишите короткий шаблон <code>.github/PULL_REQUEST_TEMPLATE.md</code> на 7–8 чекбоксов именно под ваш текущий сервис (включая вашу БД, контракты, 5-минутный exploratory и метрику, которую вы смотрите после деплоя). В следующий PR реально пройдите все пункты по таймеру за 15 минут и запишите, сколько багов успели поймать до мержа.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Elisabeth Hendrickson — «Explore It!: Reduce Risk and Increase Confidence with Exploratory Testing» (Pragmatic Bookshelf, 2013)</strong> — лучшая практическая книга о чартерах короткого исследовательского тестирования.</li>
        <li><strong>Atul Gawande — «The Checklist Manifesto: How to Get Things Right» (2009)</strong> — почему короткие 60-секундные чек-листы спасают экспертов от предсказуемых промахов.</li>
        <li><strong>Google Engineering Practices — Code Review &amp; Small CLs</strong> — обоснование, почему маленькие атомарные изменения проверяются на порядок надёжнее больших веток.</li>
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

    /* 1. Interactive Solo Owner DoD Flow Diagram */
    const dodNodes = {
      spec: {
        title: '1. Сверка спеки и граничных случаев (2 минуты)',
        badge: 'Перед открытием PR',
        desc: 'Перечитайте исходную задачу и критерии приёмки глазами клиента, а не по памяти. Проверьте каждый граничный случай: 0, пустой список, максимум, отмена, права разных ролей.',
        leftLabel: 'Что часто всплывает',
        leftVal: 'Забытый текст ошибки, неучтённый статус в FSM или тихое расхождение между тем, что просили, и тем, что сгенерировал агент.',
        rightLabel: 'Выходной артефакт',
        rightVal: 'Короткий абзац «Что проверено» прямо в описании PR.'
      },
      autogates: {
        title: '2. Зелёные авто-гейты в CI (5–8 минут)',
        badge: 'Базовый автоматический щит',
        desc: 'Все обязательные барьеры пройдены без ручных обходов: линтеры, oasdiff/buf, go test -race на реальном Postgres, Vitest + MSW и шардированный Playwright Smoke.',
        leftLabel: 'На что глянуть лично',
        leftVal: 'Убедитесь, что в новых тестах нет моков БД, пустых ассертов err == nil и отключённых скипов (t.Skip / test.skip).',
        rightLabel: 'Красный флаг',
        rightVal: 'Если джоба прошла только после второго Rerun, зафиксируйте флейк, а не игнорируйте его.'
      },
      auditor: {
        title: '3. Независимый ИИ-аудитор в чистом контексте (3 минуты)',
        badge: 'Второй взгляд без предвзятости',
        desc: 'Отдельный агент без истории создания кода получает только требования и полный git diff, чтобы прицельно искать IDOR, гонки, поломки контракта и халтуру в тестах.',
        leftLabel: 'Что закрывает лучше всего',
        leftVal: 'Забытые проверки владельца объекта, необработанные ошибки, утечки горутин и несовместимость N-1 миграций.',
        rightLabel: 'Когда звать человека',
        rightVal: 'Деньги/биллинг, AuthN/AuthZ, необратимые DDL и публичные внешние API всегда идут на ревью второго живого инженера.'
      },
      exploratory: {
        title: '4. Пятиминутный Exploratory на Preview-стенде',
        badge: 'Проверка глазами пользователя',
        desc: 'Пять чартеров по одной минуте на живом URL ветки: медленная сеть + двойной клик, неудобные входы, чужой ID в URL, экран 375px + Tab-навигация, чистая консоль и логи.',
        leftLabel: 'Почему не на localhost',
        leftVal: 'Preview-стенд проверяет реальный деплой, переменные окружения, миграции, CORS и прокси.',
        rightLabel: 'Результат',
        rightVal: 'Отсекает до 80% визуальных и UX-багов, которые автотесты не умеют замечать.'
      },
      rollout: {
        title: '5. Готовность к выкатке и откату за 5 минут',
        badge: 'Ограничение радиуса поражения',
        desc: 'До нажатия Merge вы точно знаете, как выключить фичу за минуту (фича-флаг или откат образа) и убедились, что старая версия кода переживёт новую схему БД.',
        leftLabel: 'Проверка миграций',
        leftVal: 'Нет блокирующих ALTER/CREATE INDEX на горячих таблицах, удаление колонок вынесено в отдельный шаг после деплоя.',
        rightLabel: 'Чёткий ответ',
        rightVal: 'Если нельзя объяснить план отката в одном предложении — выкатывать рано.'
      },
      watch: {
        title: '6. Пост-релизный Watch (15 минут после деплоя)',
        badge: 'Финальное подтверждение',
        desc: 'После выкатки в прод инженер 15 минут смотрит на три панели: технические ошибки (5xx/4xx, p99), логи новой фичи (отсутствие паник и спама ретраев) и целевую бизнес-метрику.',
        leftLabel: 'Критерий успеха',
        leftVal: 'Фича реально используется, бизнес-метрика не просела, число ошибок и латентность в пределах нормы.',
        rightLabel: 'Если что-то пошло не так',
        rightVal: 'Сначала быстрый откат или выключение флага, затем разбор и регрессионный тест.'
      }
    };

    const inspectorEl = rootEl.querySelector('#dodFlowInspector');
    const svgNodes = rootEl.querySelectorAll('#dodFlowWidget .svg-node');

    function selectDodNode(key) {
      const d = dodNodes[key] || dodNodes.spec;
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
      n.addEventListener('click', () => selectDodNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectDodNode(n.dataset.node);
        }
      });
    });
    selectDodNode('spec');

    /* 2. Interactive DoD Checklist & Go/Hold Gate */
    const presets = {
      'crud-feature': {
        diffSize: 350,
        riskTier: 2,
        checks: { ac: true, integ: true, contract: true, auditor: true, exploratory: true, authz: true, rollback: true, obs: true, human: false }
      },
      'hotfix-low-risk': {
        diffSize: 100,
        riskTier: 1,
        checks: { ac: true, integ: true, contract: false, auditor: true, exploratory: true, authz: false, rollback: true, obs: false, human: false }
      },
      'billing-tx': {
        diffSize: 450,
        riskTier: 3,
        checks: { ac: true, integ: true, contract: true, auditor: true, exploratory: false, authz: true, rollback: false, obs: true, human: false }
      },
      'public-api-migration': {
        diffSize: 600,
        riskTier: 3,
        checks: { ac: true, integ: true, contract: true, auditor: true, exploratory: true, authz: true, rollback: true, obs: true, human: true }
      }
    };

    const diffSizeInput = rootEl.querySelector('#diffSizeInput');
    const riskTierInput = rootEl.querySelector('#riskTierInput');
    const diffSizeVal = rootEl.querySelector('#diffSizeVal');
    const riskTierVal = rootEl.querySelector('#riskTierVal');
    const checkInputs = Array.from(rootEl.querySelectorAll('#dodChecksGrid input[type="checkbox"]'));
    const presetBtns = rootEl.querySelectorAll('#dodPresets .preset-btn');

    const dodDecisionVal = rootEl.querySelector('#dodDecisionVal');
    const dodDecisionHint = rootEl.querySelector('#dodDecisionHint');
    const dodBlockersVal = rootEl.querySelector('#dodBlockersVal');
    const dodBlockersHint = rootEl.querySelector('#dodBlockersHint');
    const dodRolloutVal = rootEl.querySelector('#dodRolloutVal');
    const dodRolloutHint = rootEl.querySelector('#dodRolloutHint');
    const barsEl = rootEl.querySelector('#dodBars');
    const verdictEl = rootEl.querySelector('#dodVerdict');

    const tierNames = { 1: 'Tier-2 (низкий)', 2: 'Tier-1 (средний)', 3: 'Tier-0 (критичный)' };
    const checkLabels = {
      ac: 'сверка критериев приёмки',
      integ: 'зелёные интеграционные тесты и -race',
      contract: 'контракт и N-1 миграция',
      auditor: 'независимый ИИ-аудитор',
      exploratory: '5-минутный exploratory на preview',
      authz: 'проверка IDOR и прав доступа',
      rollback: 'план быстрого отката',
      obs: 'логи и метрика для Watch',
      human: 'ревью второго живого инженера'
    };

    function updateDod() {
      const diffSize = Number(diffSizeInput.value);
      const tier = Number(riskTierInput.value);
      diffSizeVal.textContent = `${diffSize} ${pluralRu(diffSize, ['строка', 'строки', 'строк'])}`;
      riskTierVal.textContent = tierNames[tier] || tierNames[2];

      const stateMap = {};
      checkInputs.forEach((cb) => {
        stateMap[cb.dataset.check] = cb.checked;
      });

      const required = ['ac', 'integ', 'exploratory', 'rollback'];
      if (tier >= 2) required.push('auditor', 'authz', 'obs', 'contract');
      if (tier === 3 || diffSize >= 800) required.push('human');

      const missing = required.filter((k) => !stateMap[k]);
      const doneReq = required.length - missing.length;
      const readinessPct = Math.round((doneReq / required.length) * 100);
      const totalChecked = Object.values(stateMap).filter(Boolean).length;
      const sizeHealth = diffSize <= 400 ? 95 : diffSize <= 750 ? 68 : 35;

      const isGo = missing.length === 0 && diffSize <= 1000;
      const isWarnGo = missing.length === 0 && diffSize > 1000;

      dodDecisionVal.textContent = isGo ? 'GO' : isWarnGo ? 'SPLIT / GO' : 'HOLD';
      dodDecisionHint.textContent = isGo
        ? 'Можно мержить и выкатывать'
        : isWarnGo
        ? 'Пункты закрыты, но PR слишком крупный'
        : 'Закройте блокеры перед Merge';

      dodBlockersVal.textContent = `${missing.length} ${pluralRu(missing.length, ['блокер', 'блокера', 'блокеров'])}`;
      dodBlockersHint.textContent = missing.length === 0 ? 'Все обязательные барьеры пройдены' : `Из ${required.length} обязательных для ${tierNames[tier]}`;

      if (tier === 3) {
        dodRolloutVal.textContent = 'Canary + Flag';
        dodRolloutHint.textContent = '5% → 25% → 100% + Watch 15 мин';
      } else if (tier === 2) {
        dodRolloutVal.textContent = 'Feature Flag';
        dodRolloutHint.textContent = 'Быстрое отключение + Watch 15 мин';
      } else {
        dodRolloutVal.textContent = 'Direct Deploy';
        dodRolloutHint.textContent = 'Обычный деплой + проверка 5xx';
      }

      const rows = [
        { label: 'Обязательные пункты', val: readinessPct, note: `${doneReq}/${required.length}` },
        { label: 'Компактность PR', val: sizeHealth, note: `${diffSize} строк` },
        { label: 'Общий охват DoD', val: Math.round((totalChecked / checkInputs.length) * 100), note: `${totalChecked}/${checkInputs.length}` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 80 ? 'bar-fill-ok' : r.val >= 50 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${r.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${r.val}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
            </div>
          `;
        })
        .join('');

      if (missing.length > 0) {
        const missingList = missing.map((k) => checkLabels[k]).join(', ');
        verdictEl.innerHTML = `<strong>HOLD — рано нажимать Merge:</strong> для уровня ${tierNames[tier]}${diffSize >= 800 ? ' и крупного PR' : ''} не закрыто ${missing.length} ${pluralRu(missing.length, ['обязательный пункт', 'обязательных пункта', 'обязательных пунктов'])}: ${missingList}.`;
      } else if (diffSize > 1000) {
        verdictEl.innerHTML = `<strong>Внимание на размер PR (${diffSize} строк):</strong> чек-лист закрыт, но в крупном диффе легко просмотреть тонкую ошибку. В следующий раз разбейте историю на 2–3 PR по 300–400 строк.`;
      } else {
        verdictEl.innerHTML = `<strong>GO — готово к мержу и выкатке:</strong> все ${required.length} ${pluralRu(required.length, ['барьер пройден', 'барьера пройдены', 'барьеров пройдены'])}. Выкатывайте в режиме <strong>${dodRolloutVal.textContent}</strong> и заложите 15 минут на пост-релизный Watch.`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [diffSizeInput, riskTierInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateDod();
      });
    });
    checkInputs.forEach((cb) => {
      cb.addEventListener('change', () => {
        clearPresets();
        updateDod();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        diffSizeInput.value = p.diffSize;
        riskTierInput.value = p.riskTier;
        checkInputs.forEach((cb) => {
          cb.checked = Boolean(p.checks[cb.dataset.check]);
        });
        updateDod();
      });
    });
    updateDod();

    /* 3. Accordion */
    rootEl.querySelectorAll('#dodTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 4. Quiz (6 questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы закончили новую форму оформления заказа, все автотесты зелёные. Какой 5-минутный шаг перед мержем приносит наибольшую пользу именно против неожиданных UX- и интеграционных сбоев?',
        options: [
          'Пятиминутный exploratory по чартерам на preview-стенде: Slow 3G + двойной клик, неудобные строки, чужой ID, экран 375px и проверка консоли/логов.',
          'Ручной повторный прогон всех 80 unit-тестов по одному файлу.',
          'Добавление ещё десяти снапшот-тестов на HTML-разметку.',
          'Сразу нажать Merge — зелёных автотестов достаточно.'
        ],
        answer: 0,
        explanation: 'Автотесты проверяют известные ожидания (checking), а короткая исследовательская сессия по чартерам на живом preview-стенде быстро вскрывает наложения вёрстки, двойные клики и пробелы конфигурации.'
      },
      {
        q: '2. Почему для независимого аудита PR нужно запускать второго ИИ-агента в чистой сессии, а не спрашивать «проверь свой код на баги» в том же чате, где писалась фича?',
        options: [
          'Потому что во второй сессии код компилируется быстрее.',
          'Потому что первый агент не умеет читать <code>git diff</code>.',
          'Агент в исходном диалоге разделяет свои же ложные допущения и склонен подтверждать собственные решения, а чистый контекст с требованиями и диффом лучше ловит IDOR, гонки и халтурные тесты.',
          'Потому что чистый контекст гарантирует 100% отсутствие любых багов.'
        ],
        answer: 2,
        explanation: 'Смена контекста разрывает эффект подтверждения (confirmation bias) и превращает агента из адвоката собственного кода в придирчивого критика.'
      },
      {
        q: '3. В каком из перечисленных PR автономный мерж без второго живого инженера — недопустимый риск даже при зелёном CI и пройденном ИИ-аудите?',
        options: [
          'Правка опечатки в тексте внутренней админки.',
          'Добавление нового поля-фильтра в аналитический отчёт за фича-флагом.',
          'Ускорение локального кэширования иконок во фронтенде.',
          'Изменение логики списания средств, идемпотентности возврата и правил проверки прав доступа (AuthZ).'
        ],
        answer: 3,
        explanation: 'Деньги, AuthN/AuthZ, необратимые миграции БД и публичные внешние контракты требуют обязательного взгляда второго живого инженера.'
      },
      {
        q: '4. Что означает правило «план отката за 5 минут» в Definition of Done?',
        options: [
          'Перед мержем всегда нужно вручную сохранять полную копию прод-БД на ноутбук.',
          'До выкатки ясно, как мгновенно нейтрализовать фичу (выключить фича-флаг или откатить бинарник) и убедиться, что старая версия кода совместима с новой схемой БД.',
          'Откат должен занимать ровно 5 минут, не быстрее и не медленнее.',
          'Запрещено вообще использовать миграции БД в продуктовых задачах.'
        ],
        answer: 1,
        explanation: 'Обратимая миграция (Expand-Contract) и фича-флаг позволяют вернуть продакшен в норму за минуты без потери данных.'
      },
      {
        q: '5. Инженер выкатил новую фичу в пятницу в 17:55, увидел статус «Deployed» и закрыл ноутбук до понедельника. Какой этап DoD нарушен?',
        options: [
          'Этап статического анализа кода.',
          'Этап шардирования Playwright.',
          'Этап 15-минутного пост-релизного Watch: проверка 5xx/p99, структурных логов и целевой бизнес-метрики на живом трафике.',
          'Никакой этап не нарушен — после статуса Deployed работа завершена.'
        ],
        answer: 2,
        explanation: 'Владелец задачи под ключ подтверждает здоровье фичи на живом трафике в первые 15 минут после выкатки — тихие провалы конверсии и спам ретраев видны только там.'
      },
      {
        q: '6. Кодинг-агент сгенерировал целую фичу в одном PR на 1 400 строк кода. Как лучше поступить инженеру «под ключ»?',
        options: [
          'Разбить изменение на 2–3 небольших вертикальных PR по 250–400 строк (например, схема + бэк за флагом → UI → включение флага), чтобы реально проаудировать каждый кусок.',
          'Принять как есть, но увеличить таймаут CI в два раза.',
          'Удалить тесты из PR, чтобы сократить дифф до 700 строк.',
          'Отключить линтеры, чтобы быстрее пройти проверку.'
        ],
        answer: 0,
        explanation: 'Маленькие атомарные PR радикально повышают качество и собственного аудита, и ревью коллегой, а также упрощают изоляцию причины при откате.'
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

    /* 5. Practice Notes button */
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
