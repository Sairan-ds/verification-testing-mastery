window.QA_LESSONS['10-testing-isolation-and-idempotency'] = {
  lead: 'Последовательный тест на реальном PostgreSQL всё равно пропустит двойное списание, Lost Update и Write Skew: по одному запросу код выглядит безупречно. Разбираем, как в Go-тесте намеренно сталкивать 20 транзакций на Start Gate, воспроизводить аномалии изоляции, проверять ретраи 40001 и гарантировать честную идемпотентность.',
  html: `
    <section class="lesson-section">
      <h2 id="sequential-tests-blindspot">Почему одиночный тест пропускает двойное списание</h2>
      <p>Типичная авария в биллинге или складском учёте: на счёте клиента 1 000 рублей. Он дважды кликает «Оплатить» (или мобильный клиент ретраит запрос на границе таймаута), и два одинаковых POST-запроса прилетают на разные поды сервиса в одну миллисекунду. Оба пода в уровне изоляции по умолчанию <code>READ COMMITTED</code> читают <code>SELECT balance FROM wallets WHERE id = $1</code>, видят 1 000, проверяют <code>1000 &gt;= 800</code> и делают <code>UPDATE wallets SET balance = $1</code>.</p>
      <p>Обычный интеграционный тест вызывает <code>Withdraw(ctx, walletID, 800)</code> один раз, затем проверяет баланс 200 и гордо закрывает задачу. Второй вызов <em>после</em> первого тоже вернёт ошибку нехватки средств. Чтобы увидеть баг до продакшена, тест обязан воспроизвести именно <strong>одновременное перекрытие двух транзакций</strong> на реальном пуле PostgreSQL.</p>

      <div class="widget-card" id="txCollisionWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Механика барьерного теста конкурентных транзакций в PostgreSQL</div>
            <div class="widget-subtitle">Кликните по любому этапу (или выберите клавишей Enter), чтобы понять, где рождается аномалия и как её поймать</div>
          </div>
          <span class="badge badge-cobalt">Start Gate → PG Locks → Invariant</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Схема конкурентного теста транзакций в PostgreSQL от стартового барьера до проверки инварианта баланса">
              <defs>
                <marker id="qa10Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СТОЛКНОВЕНИЕ В GO (N СОЕДИНЕНИЙ)</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">РЕАКЦИЯ POSTGRES И ИНВАРИАНТ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa10Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa10Arrow)" />
                <line class="svg-arrow" x1="364" y1="176" x2="412" y2="86" marker-end="url(#qa10Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa10Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa10Arrow)" />
              </g>

              <g class="svg-node active" data-node="seed" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Сидинг и пул</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">MaxConns &gt;= N</text>
              </g>

              <g class="svg-node" data-node="gate" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Start Gate</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">20 горутин разом</text>
              </g>

              <g class="svg-node" data-node="overlap" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Перекрытие BEGIN → SELECT → UPDATE</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">детерминированно или через 20 параллельных сессий</text>
              </g>

              <g class="svg-node" data-node="lock" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Защита в БД</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">FOR UPDATE / UNIQUE</text>
              </g>

              <g class="svg-node" data-node="retry" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Ошибки 40001 / 23505</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">ретрай или 409</text>
              </g>

              <g class="svg-node" data-node="check" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Сверка итогового инварианта в PostgreSQL</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">balance &gt;= 0 · SUM(ledger) == 0 · ровно 1 успех</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="txCollisionInspector"></div>
        </div>
      </div>

      <p>Обратите внимание на первый блок схемы: <strong>размер пула <code>MaxConns</code> обязан быть не меньше числа атакующих горутин</strong> (например, <code>MaxConns = 25</code> для 20 горутин). Если оставить маленький пул на 2 соединения, 18 горутин просто встанут в очередь на стороне клиента Go, и вы случайно сериализуете транзакции в самом тесте, так и не устроив реальную гонку внутри PostgreSQL.</p>
    </section>

    <section class="lesson-section">
      <h2 id="start-gate-lost-update">Паттерн Start Gate: ловим Lost Update и проверяем FOR UPDATE</h2>
      <p>Для проверки одиночной строки (кошелёк, квота промокода, остаток товара на складе) достаточно столкнуть 20 параллельных вызовов на балансе, которого хватает ровно на 1 или 3 списания. Если в реализации нет <code>SELECT ... FOR UPDATE</code> или атомарного условия <code>UPDATE wallets SET balance = balance - $1 WHERE id = $2 AND balance &gt;= $1</code>, барьерный тест стабильно пробивает защиту с первого прогона.</p>

<pre><code>func TestWallet_ConcurrentWithdraw_NoOverdraft(t *testing.T) {
    t.Parallel()
    pool := NewTestDBWithMaxConns(t, 25)
    ctx := context.Background()

    walletID := seedWallet(t, pool, 1000) // на счёте 1000 копеек
    svc := NewBillingService(pool)

    const workers = 20
    const amount = int64(300) // должно пройти ровно 3 списания (900), остаток 100

    var ready, done sync.WaitGroup
    ready.Add(workers)
    done.Add(workers)
    start := make(chan struct{})

    var succeeded, insufficient, unexpected atomic.Int32

    for i := 0; i &lt; workers; i++ {
        go func(idx int) {
            defer done.Done()
            ready.Done()
            &lt;-start

            key := fmt.Sprintf("withdraw-%d", idx)
            err := svc.Withdraw(ctx, walletID, amount, key)
            switch {
            case err == nil:
                succeeded.Add(1)
            case errors.Is(err, ErrInsufficientFunds):
                insufficient.Add(1)
            default:
                unexpected.Add(1)
            }
        }(i)
    }

    ready.Wait()
    close(start)
    done.Wait()

    require.Zero(t, unexpected.Load(), "unexpected DB/serialization errors")
    require.Equal(t, int32(3), succeeded.Load(), "expected exactly 3 withdrawals")
    require.Equal(t, int32(17), insufficient.Load())
    require.Equal(t, int64(100), readWalletBalance(t, pool, walletID))
}</code></pre>

      <p>Этот тест хорош тем, что проверяет поведение как чёрный ящик: неважно, защитили ли вы списание через <code>SELECT FOR UPDATE</code>, атомарный <code>UPDATE ... RETURNING</code> или <code>CHECK (balance &gt;= 0)</code> + обработку <code>23514</code>. Если при рефакторинге кто-то случайно уберёт <code>FOR UPDATE</code> или ослабит условие, тест мгновенно станет красным.</p>
    </section>

    <section class="lesson-section">
      <h2 id="write-skew-and-serializable">Write Skew под REPEATABLE READ и тест ретраев на SQLSTATE 40001</h2>
      <p>Опытные инженеры иногда переключают транзакцию на <code>REPEATABLE READ</code> и считают, что теперь гонки невозможны. Это опасное заблуждение: в PostgreSQL <code>REPEATABLE READ</code> (реализация Snapshot Isolation) защищает от Lost Update на <em>одной и той же</em> строке, но полностью пропускает <strong>Write Skew</strong> — когда две транзакции читают общий набор строк, принимают решение по его сумме и обновляют <em>разные</em> строки.</p>
      <p>Классический бизнес-пример: у компании лимит 10 000 рублей суммарно по всем корпоративным картам. Две транзакции одновременно читают <code>SELECT SUM(spent) FROM cards WHERE company_id = 7</code> (видят 6 000), каждая считает, что может потратить 3 500, и обновляет свою отдельную строку карты (<code>card_id = 1</code> и <code>card_id = 2</code>). Под <code>REPEATABLE READ</code> обе успешно коммитятся, и суммарный расход пробивает лимит до 13 000.</p>
      <p>Чтобы <strong>детерминированно</strong> воспроизвести Write Skew в тесте без угадывания таймингов, используйте двухшаговую синхронизацию (как в знаменитом наборе Martin Kleppmann Hermitage): откройте две реальные транзакции <code>txA</code> и <code>txB</code>, выполните <code>SELECT SUM</code> в обеих до любого <code>UPDATE</code>, затем выполните <code>UPDATE</code> в обеих и вызовите <code>Commit</code>. Под <code>REPEATABLE READ</code> оба коммита пройдут (доказывая уязвимость); под <code>SERIALIZABLE</code> (или с блокировкой родительской строки <code>SELECT 1 FROM companies WHERE id = 7 FOR UPDATE</code>) одна из транзакций получит ошибку <code>SQLSTATE 40001</code> (<code>serialization_failure</code>).</p>

<pre><code>func isRetryablePgErr(err error) bool {
    var pgErr *pgconn.PgError
    if !errors.As(err, &amp;pgErr) {
        return false
    }
    // 40001 = serialization_failure, 40P01 = deadlock_detected
    return pgErr.Code == "40001" || pgErr.Code == "40P01"
}

func TestTxRetry_RecoversOnSerializationFailure(t *testing.T) {
    t.Parallel()
    var attempts atomic.Int32

    err := RunWithSerializableRetry(context.Background(), 4, func(ctx context.Context) error {
        if attempts.Add(1) &lt;= 2 {
            return &amp;pgconn.PgError{Code: "40001", Message: "could not serialize access"}
        }
        return nil
    })

    require.NoError(t, err)
    require.Equal(t, int32(3), attempts.Load())
}</code></pre>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Аномалия</th>
              <th>Уровень в PostgreSQL, где проявляется</th>
              <th>Защита в коде / БД</th>
              <th>Как поймать тестом</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Lost Update</strong></td>
              <td class="mono">READ COMMITTED</td>
              <td><code>SELECT FOR UPDATE</code> или атомарный <code>UPDATE ... WHERE</code></td>
              <td>Start Gate из 20 горутин на один кошелёк и проверка остатка.</td>
            </tr>
            <tr>
              <td><strong>Write Skew</strong></td>
              <td class="mono">REPEATABLE READ</td>
              <td><code>SERIALIZABLE</code> + ретрай <code>40001</code> или блокировка родителя</td>
              <td>Две перекрытые транзакции читают общий <code>SUM</code> и правят разные строки.</td>
            </tr>
            <tr>
              <td><strong>Deadlock (40P01)</strong></td>
              <td class="mono">Любой уровень</td>
              <td>Фиксированная сортировка ID перед <code>FOR UPDATE</code></td>
              <td>Встречные параллельные переводы A → B и B → A за одним барьером.</td>
            </tr>
            <tr>
              <td><strong>In-flight дубль</strong></td>
              <td class="mono">Любой уровень</td>
              <td><code>UNIQUE (user_id, key)</code> + <code>ON CONFLICT DO NOTHING</code></td>
              <td>10 параллельных запросов с одним <code>Idempotency-Key</code>.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-accent">
        <div class="callout-title">Проверяйте и реальный ретрай, и его предел</div>
        <p>Помимо unit-теста на цикл ретрая, прогоняйте сам барьерный тест с 15 конкурентными транзакциями под <code>SERIALIZABLE</code>: все законные запросы должны завершиться успехом (через внутренний ретрай <code>40001</code>), а не просочиться клиенту как HTTP 500. При постоянном конфликте цикл обязан остановиться на лимите попыток и вернуть контролируемую ошибку.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="isolation-anomaly-lab">Лаборатория: симулятор конкурентных списаний и стратегий защиты</h2>
      <p>Проверьте, как ведут себя разные стратегии в PostgreSQL, когда на один кошелёк или общий лимит одновременно падают десятки запросов. Выберите пресет или настройте параметры ниже.</p>

      <div class="widget-card" id="txSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор конкурентных транзакций в PostgreSQL</div>
            <div class="widget-subtitle">Сравните незащищённый READ COMMITTED, SELECT FOR UPDATE, SERIALIZABLE с ретраем и Idempotency-Key</div>
          </div>
          <span class="badge badge-accent">ACID Collision Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="txPresets">
            <button type="button" class="preset-btn active" data-preset="naive-rc">READ COMMITTED без блокировок</button>
            <button type="button" class="preset-btn" data-preset="for-update">SELECT FOR UPDATE (одна строка)</button>
            <button type="button" class="preset-btn" data-preset="serializable">SERIALIZABLE + ретрай 40001</button>
            <button type="button" class="preset-btn" data-preset="idempotent-retry">20 дублей одного Idempotency-Key</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Одновременных запросов за Start Gate</span>
                <span class="calc-field-val" id="txReqVal">20</span>
              </span>
              <input type="range" id="txReqInput" min="2" max="40" step="2" value="20" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Начальный баланс кошелька</span>
                <span class="calc-field-val" id="txBalVal">1000 ₽</span>
              </span>
              <input type="range" id="txBalInput" min="200" max="5000" step="200" value="1000" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Сумма каждого списания</span>
                <span class="calc-field-val" id="txAmtVal">300 ₽</span>
              </span>
              <input type="range" id="txAmtInput" min="100" max="1000" step="100" value="300" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Стратегия защиты (1..4)</span>
                <span class="calc-field-val" id="txModeVal">Нет блокировки (RC)</span>
              </span>
              <input type="range" id="txModeInput" min="1" max="4" step="1" value="1" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="txSameKeyToggle" />
              <span>Все запросы несут один <code>Idempotency-Key</code> (сетевой шторм ретраев)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="txRetry40001Toggle" checked />
              <span>Включён цикл ретраев на <code>SQLSTATE 40001</code></span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Успешных списаний</div>
              <div class="metric-value" id="txSuccVal">7</div>
              <div class="metric-hint" id="txSuccHint">Допустимо не более 3</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Итоговый баланс в БД</div>
              <div class="metric-value" id="txFinalBalVal">-1100 ₽</div>
              <div class="metric-hint" id="txFinalBalHint">Овердрафт! Инвариант сломан</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Конфликтов 40001 / дублей</div>
              <div class="metric-value" id="txConfVal">4 дубля</div>
              <div class="metric-hint" id="txConfHint">Неконтролируемые аномалии</div>
            </div>
          </div>

          <div class="bar-rows" id="txBars"></div>
          <div class="calc-verdict" id="txVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="idempotency-and-ledger">Три сценария Idempotency-Key и инвариант двойной записи</h2>
      <p>Паттерн <code>Idempotency-Key</code> (по стандарту Stripe и платёжных API) защищает клиента от повторного списания при обрыве ответа сети. Но в тестах почти всегда проверяют лишь самый лёгкий случай — повторный запрос через секунду. На практике обязательны все три сценария из вкладок ниже.</p>

      <div class="widget-card" id="idempTabsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Полная матрица тестирования Idempotency-Key</div>
            <div class="widget-subtitle">Три сценария, которые обязаны быть в интеграционных тестах каждого платёжного эндпоинта</div>
          </div>
          <span class="badge badge-violet">Sequential · In-Flight · Mismatch</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="seq">1. Повтор после успеха</button>
            <button type="button" class="tab-btn" data-tab="inflight">2. Параллельный in-flight</button>
            <button type="button" class="tab-btn" data-tab="mismatch">3. Тот же ключ, другой payload</button>
          </div>

          <div class="tab-panel active" data-panel="seq">
            <p><strong>Сценарий:</strong> первый запрос с ключом <code>idem-abc</code> создаёт платёж № 701 и возвращает <code>201 Created</code>. Второй запрос с тем же ключом и тем же телом приходит после завершения первого.</p>
            <p><strong>Что проверять:</strong> возвращается сохранённый ответ с тем же <code>payment_id = 701</code> (код 200/201), баланс списан ровно один раз, а внешний платёжный шлюз (или таблица проводок) получил ровно 1 запись.</p>
          </div>

          <div class="tab-panel" data-panel="inflight">
            <p><strong>Сценарий:</strong> 10 горутин за Start Gate одновременно отправляют запрос с одним и тем же <code>Idempotency-Key = idem-race</code>, пока первая транзакция ещё не успела закоммитить результат.</p>
            <p><strong>Как защищено в БД:</strong> таблица <code>idempotency_keys</code> с <code>PRIMARY KEY (user_id, key)</code>. В начале транзакции вставляется строка со статусом <code>in_progress</code> (<code>INSERT ... ON CONFLICT DO NOTHING</code>). Проигравшие 9 горутин видят конфликт и либо возвращают <code>409 Conflict (Retry-After)</code>, либо ждут завершения первой и отдают её результат.</p>
            <p><strong>Что проверять:</strong> ровно 1 списание в БД, 0 ошибок 500, ноль дублирующих проводок.</p>
          </div>

          <div class="tab-panel" data-panel="mismatch">
            <p><strong>Сценарий:</strong> клиент сначала отправил ключ <code>idem-xyz</code> на сумму <code>500 ₽</code>, а затем по ошибке переиспользовал тот же ключ с суммой <code>9 900 ₽</code> (или другим получателем).</p>
            <p><strong>Что проверять:</strong> сервис сравнивает SHA-256 хеш тела запроса с сохранённым в строке ключа и жёстко отклоняет запрос с <code>422 Unprocessable Entity</code> или <code>409 Conflict</code> — никогда не возвращает старый «успешный» ответ на новую сумму.</p>
          </div>
        </div>
      </div>

      <p>Для финансовых и складских сервисов добавляйте поверх барьерных тестов <strong>инвариант двойной записи (ledger invariant)</strong>: запустите 50 случайных параллельных переводов между 5 счетами в обе стороны (хороший тест заодно на отсутствие дедлоков <code>40P01</code> при разном порядке блокировки пар счетов!). В конце теста проверьте два равенства: сумма балансов всех 5 счетов равна исходной до копейки, а сумма всех проводок <code>SUM(delta)</code> в журнале равна нулю.</p>
    </section>

    <section class="lesson-section">
      <h2 id="ai-tx-traps">Четыре ловушки ИИ в тестах транзакций и идемпотентности</h2>
      <p>Кодинг-агенты часто «доказывают» транзакционную безопасность тестами, которые на самом деле не создают конкуренции в БД.</p>

      <div class="accordion-list" id="txTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Тест идемпотентности гоняет запросы строго друг за другом</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если проверить <code>SELECT</code> в таблице ключей до вставки без <code>UNIQUE</code> ограничения, два последовательных запроса пройдут на ура, а два параллельных оба увидят «ключа нет» и спишут деньги дважды. Всегда добавляйте параллельный in-flight тест через Start Gate.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Изоляция теста через Tx Rollback в барьерном тесте</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Агент заворачивает конкурентный тест в одну общую транзакцию. Поскольку соединение <code>pgx.Tx</code> однопоточное и не фиксирует коммиты, параллельные горутины либо падают с <code>conn busy</code>, либо выстраиваются в очередь и вообще не тестируют конкурентные транзакции Postgres. Барьерные тесты всегда бегут на отдельной БД (Template DB) с реальным <code>pgxpool</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Тест не проверяет случайный порядок блокировок двух счетов (дедлок 40P01)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Перевод A → B тестируется только в одну сторону. Как только в проде одновременно идут переводы A → B и B → A без сортировки ID перед <code>SELECT FOR UPDATE</code>, PostgreSQL ловит deadlock (<code>40P01</code>). Всегда тестируйте встречные переводы A → B и B → A одновременно за одним барьером.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Проверка успешного ответа без проверки состояния БД</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Агент проверяет, что один из запросов вернул <code>nil</code>, а остальные ошибку, но не запрашивает итоговый баланс и таблицу <code>ledger_entries</code>. Откатившаяся наполовину операция или лишняя строка проводки останутся невидимыми. Всегда читайте финальное состояние прямо из PostgreSQL.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, как устроены аномалии изоляции и барьерные тесты в PostgreSQL.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: сломайте собственный сервис барьерным тестом</div>
        <p>Выберите в своём проекте самую критичную операцию изменения остатка, статуса или лимита (списание, бронь, применение промокода). Напишите барьерный тест на 20 горутин против реального PostgreSQL с <code>MaxConns = 25</code>. Сначала прогоните его на текущей реализации, затем временно уберите <code>FOR UPDATE</code> или <code>UNIQUE</code> индекс и убедитесь, что тест стабильно падает, ловя нарушение инварианта. Запишите наблюдения в заметки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Martin Kleppmann — Hermitage Test Suite (github.com/ept/hermitage)</strong> — эталонные SQL-сценарии воспроизведения всех аномалий изоляции (Lost Update, Write Skew, Phantom) в PostgreSQL и других СУБД.</li>
        <li><strong>Stripe Engineering — «Designing Robust and Predictable APIs with Idempotency»</strong> — промышленный стандарт реализации и проверки <code>Idempotency-Key</code>.</li>
        <li><strong>PostgreSQL Documentation — Chapter 13.2 «Transaction Isolation»</strong> — точные гарантии Read Committed, Repeatable Read и Serializable (SSI) в PostgreSQL.</li>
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

    /* 1. Interactive Collision Diagram */
    const txNodes = {
      seed: {
        title: '1. Сидинг и настройка pgxpool (MaxConns >= N)',
        badge: 'Обязательное условие гонки',
        desc: 'База клонируется из шаблона, засевается начальный баланс и открывается пул с MaxConns больше числа горутин.',
        leftLabel: 'Почему это важно',
        leftVal: 'Если MaxConns = 2 при 20 горутинах, клиент Go сам выстроит запросы в очередь и скроет гонку в БД.',
        rightLabel: 'Стартовый баланс',
        rightVal: 'Выбирайте сумму, которой хватает ровно на 1–3 списания из 20 (например, 1000 при шаге 300), чтобы перерасход был очевиден.'
      },
      gate: {
        title: '2. Стартовый барьер (Start Gate)',
        badge: 'ready.Wait() → close(start)',
        desc: 'Все 20 горутин встают на канал start и выстреливают в PostgreSQL в одну миллисекунду.',
        leftLabel: 'Встречные операции',
        leftVal: 'Для переводов между счетами запускайте половину горутин A → B, а половину B → A — это сразу проверяет дедлоки 40P01.',
        rightLabel: 'Идемпотентность',
        rightVal: 'Для in-flight теста все 20 горутин передают одинаковый Idempotency-Key.'
      },
      overlap: {
        title: '3. Перекрытие транзакций в PostgreSQL',
        badge: 'Окно аномалии',
        desc: 'Несколько сессий одновременно открывают BEGIN и читают одно и то же состояние до фиксации изменений конкурентами.',
        leftLabel: 'Lost Update',
        leftVal: 'Под READ COMMITTED без блокировок две сессии читают balance=1000 и обе записывают 700, теряя одно списание.',
        rightLabel: 'Write Skew',
        rightVal: 'Под REPEATABLE READ две сессии читают общий SUM и обновляют разные строки — снимок не видит конфликта.'
      },
      lock: {
        title: '4. Механизм защиты в БД',
        badge: 'FOR UPDATE / UNIQUE / SSI',
        desc: 'Строка блокируется эксклюзивно (SELECT ... FOR UPDATE), обновляется атомарно (UPDATE ... WHERE balance >= $1), либо защищается UNIQUE-индексом / SERIALIZABLE.',
        leftLabel: 'Одиночная строка',
        leftVal: 'SELECT FOR UPDATE или атомарный UPDATE с проверкой условия — быстро и предсказуемо.',
        rightLabel: 'Группа строк (Write Skew)',
        rightVal: 'Либо SERIALIZABLE с циклом ретраев, либо блокировка общей родительской строки FOR UPDATE.'
      },
      retry: {
        title: '5. Обработка 40001 / 40P01 / 23505',
        badge: 'Контролируемые коды PG',
        desc: 'При SERIALIZABLE Postgres честно обрывает конфликтующую транзакцию кодом 40001; при вставке дубля ключа — кодом 23505.',
        leftLabel: 'Правильная реакция сервиса',
        leftVal: 'На 40001/40P01 — повторить транзакцию целиком с коротким джиттером; на 23505 по ключу идемпотентности — вернуть сохранённый ответ или 409.',
        rightLabel: 'Что ловит тест',
        rightVal: 'Протекание сырой ошибки pgconn.PgError как 500 Internal Server Error наружу.'
      },
      check: {
        title: '6. Сверка финального инварианта в БД',
        badge: 'Источник правды — Postgres',
        desc: 'После wg.Wait() тест читает реальные таблицы wallets и ledger_entries и сверяет математику.',
        leftLabel: 'Три главных ассерта',
        leftVal: 'balance >= 0, число успехов == ожидаемому, SUM(delta) в журнале == сумме списаний и 0 неожиданных ошибок.',
        rightLabel: 'Зачем смотреть в БД',
        rightVal: 'Проверка только кодов возврата в Go не поймает лишнюю строку проводки или незафиксированный откат.'
      }
    };

    const inspectorEl = rootEl.querySelector('#txCollisionInspector');
    const svgNodes = rootEl.querySelectorAll('#txCollisionWidget .svg-node');

    function selectNode(key) {
      const d = txNodes[key] || txNodes.seed;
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
      n.addEventListener('click', () => selectNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectNode(n.dataset.node);
        }
      });
    });
    selectNode('seed');

    /* 2. ACID Collision Simulator */
    const modeNames = {
      1: 'READ COMMITTED без блокировок',
      2: 'SELECT FOR UPDATE (блокировка строки)',
      3: 'SERIALIZABLE (SSI)',
      4: 'Idempotency-Key (UNIQUE) + FOR UPDATE'
    };

    const txPresets = {
      'naive-rc': { req: 20, bal: 1000, amt: 300, mode: 1, sameKey: false, retry: true },
      'for-update': { req: 20, bal: 1000, amt: 300, mode: 2, sameKey: false, retry: true },
      serializable: { req: 20, bal: 1000, amt: 300, mode: 3, sameKey: false, retry: true },
      'idempotent-retry': { req: 20, bal: 1000, amt: 300, mode: 4, sameKey: true, retry: true }
    };

    const reqInput = rootEl.querySelector('#txReqInput');
    const balInput = rootEl.querySelector('#txBalInput');
    const amtInput = rootEl.querySelector('#txAmtInput');
    const modeInput = rootEl.querySelector('#txModeInput');
    const sameKeyToggle = rootEl.querySelector('#txSameKeyToggle');
    const retryToggle = rootEl.querySelector('#txRetry40001Toggle');

    const reqVal = rootEl.querySelector('#txReqVal');
    const balVal = rootEl.querySelector('#txBalVal');
    const amtVal = rootEl.querySelector('#txAmtVal');
    const modeVal = rootEl.querySelector('#txModeVal');

    const succVal = rootEl.querySelector('#txSuccVal');
    const succHint = rootEl.querySelector('#txSuccHint');
    const finalBalVal = rootEl.querySelector('#txFinalBalVal');
    const finalBalHint = rootEl.querySelector('#txFinalBalHint');
    const confVal = rootEl.querySelector('#txConfVal');
    const confHint = rootEl.querySelector('#txConfHint');
    const barsEl = rootEl.querySelector('#txBars');
    const verdictEl = rootEl.querySelector('#txVerdict');
    const presetBtns = rootEl.querySelectorAll('#txPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateTxSim() {
      const reqs = Number(reqInput.value);
      const startBal = Number(balInput.value);
      const amt = Number(amtInput.value);
      const mode = Number(modeInput.value);
      const sameKey = sameKeyToggle.checked;
      const hasRetry = retryToggle.checked;

      reqVal.textContent = `${reqs} ${pluralRu(reqs, ['запрос', 'запроса', 'запросов'])}`;
      balVal.textContent = `${startBal} ₽`;
      amtVal.textContent = `${amt} ₽`;
      modeVal.textContent = modeNames[mode];

      const maxLegalByBal = Math.floor(startBal / amt);
      const expectedLegal = sameKey ? Math.min(1, maxLegalByBal) : Math.min(reqs, maxLegalByBal);

      let actualSucc = 0;
      let finalBal = startBal;
      let anomalies = 0;
      let conflicts40001 = 0;
      let failed500 = 0;
      let integrityScore = 100;
      let uxScore = 100;

      if (mode === 1) {
        // Naive RC: concurrent wave sees initial balance, extra requests slip through
        const slipExtra = Math.min(reqs - expectedLegal, Math.max(1, Math.round(reqs * 0.35)));
        actualSucc = Math.min(reqs, expectedLegal + slipExtra);
        finalBal = startBal - actualSucc * amt;
        anomalies = Math.max(0, actualSucc - expectedLegal);
        integrityScore = anomalies === 0 ? 70 : clamp(25 - anomalies * 5, 5, 30);
        uxScore = 40;
      } else if (mode === 2) {
        // SELECT FOR UPDATE protects balance, but without Idempotency-Key sameKey causes duplicate charges!
        actualSucc = Math.min(reqs, maxLegalByBal);
        finalBal = startBal - actualSucc * amt;
        if (sameKey && actualSucc > expectedLegal) {
          anomalies = actualSucc - expectedLegal;
          integrityScore = 25;
          uxScore = 45;
        } else {
          integrityScore = 96;
          uxScore = 95;
        }
      } else if (mode === 3) {
        // SERIALIZABLE: triggers 40001 on concurrent conflicts
        conflicts40001 = Math.max(0, reqs - 1);
        if (!hasRetry) {
          actualSucc = Math.min(1, maxLegalByBal);
          failed500 = Math.max(0, Math.min(reqs, maxLegalByBal) - actualSucc);
          finalBal = startBal - actualSucc * amt;
          integrityScore = 95;
          uxScore = clamp(90 - failed500 * 18, 15, 85);
        } else {
          actualSucc = Math.min(reqs, maxLegalByBal);
          finalBal = startBal - actualSucc * amt;
          if (sameKey && actualSucc > expectedLegal) {
            anomalies = actualSucc - expectedLegal;
            integrityScore = 28;
            uxScore = 50;
          } else {
            integrityScore = 99;
            uxScore = 90;
          }
        }
      } else {
        // Mode 4: Idempotency-Key (UNIQUE) + FOR UPDATE
        actualSucc = expectedLegal;
        finalBal = startBal - actualSucc * amt;
        conflicts40001 = sameKey ? Math.max(0, reqs - 1) : 0;
        integrityScore = 100;
        uxScore = 98;
      }

      succVal.textContent = `${actualSucc}`;
      succHint.textContent = `Законный максимум: ${expectedLegal} ${pluralRu(expectedLegal, ['списание', 'списания', 'списаний'])}`;

      finalBalVal.textContent = `${finalBal} ₽`;
      finalBalHint.textContent =
        finalBal < 0
          ? 'Овердрафт! Инвариант balance >= 0 пробит'
          : anomalies > 0
          ? `Двойное списание: лишних ${anomalies * amt} ₽`
          : 'Инвариант баланса и списаний сохранён';

      if (mode === 3) {
        confVal.textContent = `${conflicts40001} (40001)`;
        confHint.textContent = hasRetry ? 'Успешно переиграны циклом ретраев' : `${failed500} ${pluralRu(failed500, ['клиент получил', 'клиента получили', 'клиентов получили'])} 500 без ретрая`;
      } else if (mode === 4 && sameKey) {
        confVal.textContent = `${conflicts40001} (23505)`;
        confHint.textContent = 'Отсечены UNIQUE-ключом идемпотентности';
      } else {
        confVal.textContent = `${anomalies} ${pluralRu(anomalies, ['дубль', 'дубля', 'дублей'])}`;
        confHint.textContent = anomalies > 0 ? 'Финансовый ущерб в продакшене' : 'Конфликты разрешены штатно';
      }

      const latencyScore = mode === 1 ? 95 : mode === 2 ? 84 : mode === 3 ? (hasRetry ? 68 : 78) : 86;

      const rows = [
        { label: 'Сохранность инварианта', val: integrityScore, note: `${integrityScore}/100` },
        { label: 'Стабильность для клиента', val: uxScore, note: `${uxScore}/100` },
        { label: 'Пропускная способность', val: latencyScore, note: `${latencyScore}/100` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 75 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${r.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${r.val}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
            </div>
          `;
        })
        .join('');

      if (finalBal < 0) {
        verdictEl.innerHTML = `<strong>Авария Lost Update:</strong> ${reqs} ${pluralRu(reqs, ['параллельный запрос', 'параллельных запроса', 'параллельных запросов'])} без блокировки пробили баланс до <strong>${finalBal} ₽</strong> (${anomalies} ${pluralRu(anomalies, ['лишнее списание', 'лишних списания', 'лишних списаний'])}). Барьерный тест поймает это за 30 мс.`;
      } else if (sameKey && anomalies > 0) {
        verdictEl.innerHTML = `<strong>Двойное списание при ретрае клиента:</strong> блокировка строки защитила от минуса, но без <code>UNIQUE</code> по <code>Idempotency-Key</code> один и тот же платёж прошёл <strong>${actualSucc} ${pluralRu(actualSucc, ['раз', 'раза', 'раз'])}</strong> вместо одного.`;
      } else if (mode === 3 && !hasRetry && failed500 > 0) {
        verdictEl.innerHTML = `<strong>Деньги целы, но клиенты ловят 500:</strong> <code>SERIALIZABLE</code> откатил конфликтующие транзакции с <code>SQLSTATE 40001</code>, а без цикла ретраев на стороне Go-сервиса ${failed500} ${pluralRu(failed500, ['законный запрос упал', 'законных запроса упали', 'законных запросов упали'])}.`;
      } else {
        verdictEl.innerHTML = `<strong>Инвариант держит удар:</strong> при ${reqs} ${pluralRu(reqs, ['одновременном запросе', 'одновременных запросах', 'одновременных запросах'])} прошло ровно ${actualSucc} ${pluralRu(actualSucc, ['списание', 'списания', 'списаний'])}, итоговый баланс <strong>${finalBal} ₽</strong>, аномалий — 0.`;
      }
    }

    function clearPreset() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [reqInput, balInput, amtInput, modeInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPreset();
        updateTxSim();
      });
    });
    [sameKeyToggle, retryToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPreset();
        updateTxSim();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = txPresets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        reqInput.value = p.req;
        balInput.value = p.bal;
        amtInput.value = p.amt;
        modeInput.value = p.mode;
        sameKeyToggle.checked = p.sameKey;
        retryToggle.checked = p.retry;
        updateTxSim();
      });
    });
    updateTxSim();

    /* 3. Idempotency Tabs */
    const tabBtns = rootEl.querySelectorAll('#idempTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#idempTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Accordion */
    rootEl.querySelectorAll('#txTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 questions, indices 0,1,2,3 evenly covered) */
    const quizData = [
      {
        q: '1. Вы написали барьерный тест с 20 горутинами на кошелёк, но в тестовом <code>pgxpool</code> оставили <code>MaxConns = 2</code>. Почему такой тест может пропустить реальный Lost Update?',
        options: [
          'Потому что pgxpool отключает транзакции при MaxConns меньше 5.',
          'Потому что 18 горутин встанут в очередь на стороне клиента Go, и PostgreSQL почти не получит одновременного перекрытия транзакций.',
          'Потому что PostgreSQL автоматически переключится на SERIALIZABLE.',
          'Потому что Start Gate не работает с маленьким пулом.'
        ],
        answer: 1,
        explanation: 'Для честного столкновения N транзакций пул соединений обязан иметь как минимум N свободных соединений.'
      },
      {
        q: '2. Чем аномалия Write Skew отличается от Lost Update в PostgreSQL?',
        options: [
          'Write Skew возникает только при отключённом WAL.',
          'Write Skew ловится уровнем REPEATABLE READ, а Lost Update — нет.',
          'При Write Skew две транзакции читают общий набор строк и обновляют разные строки, нарушая общий инвариант; REPEATABLE READ её пропускает.',
          'Write Skew происходит только при использовании ORM.'
        ],
        answer: 2,
        explanation: 'Snapshot Isolation (REPEATABLE READ в Postgres) ловит конфликт записи одной строки, но не видит пересечение по разным строкам. Нужен SERIALIZABLE или блокировка родительской строки.'
      },
      {
        q: '3. Сервис перевели на уровень изоляции <code>SERIALIZABLE</code>. Какую ошибку PostgreSQL должен уметь прозрачно повторять код сервиса?',
        options: [
          'SQLSTATE 40001 (serialization_failure) и при необходимости 40P01 (deadlock_detected).',
          'SQLSTATE 23503 (foreign_key_violation).',
          'SQLSTATE 42P01 (undefined_table).',
          'SQLSTATE 22P02 (invalid_text_representation).'
        ],
        answer: 0,
        explanation: 'Ошибки 40001 и 40P01 — штатный сигнал СУБД о конфликте конкурентных транзакций, которые нужно безопасно переиграть целиком.'
      },
      {
        q: '4. Клиент отправил платёж с <code>Idempotency-Key: k1</code> на 500 ₽, а затем по ошибке прислал повторный запрос с тем же ключом <code>k1</code>, но уже на 5 000 ₽. Как должен вести себя сервис и что проверяет тест?',
        options: [
          'Молча вернуть старый успешный ответ на 500 ₽.',
          'Провести второй платёж на 5 000 ₽ и перезаписать ключ.',
          'Удалить старую запись и вернуть 204 No Content.',
          'Сравнить хеш тела запроса с сохранённым для ключа k1 и отклонить запрос ошибкой 422 или 409.'
        ],
        answer: 3,
        explanation: 'Возврат старого ответа на изменённый payload вводит клиента в заблуждение, будто прошла новая сумма. Сравнение хеша параметров обязательно.'
      },
      {
        q: '5. Как в интеграционном тесте проверить, что перевод денег между двумя счетами не ловит дедлок (<code>40P01</code>) в продакшене?',
        options: [
          'Запустить встречные переводы A → B и B → A одновременно за одним Start Gate и проверить, что все переводы прошли и общая сумма на счетах не изменилась.',
          'Проверить 100 последовательных переводов из A в B.',
          'Замокать репозиторий и проверить порядок вызова методов Lock.',
          'Понизить уровень изоляции до READ UNCOMMITTED.'
        ],
        answer: 0,
        explanation: 'Дедлок возникает при встречном захвате блокировок в разном порядке. Встречный барьер A → B / B → A мгновенно проверяет, отсортированы ли ID счетов перед FOR UPDATE.'
      },
      {
        q: '6. Зачем в тестах <code>Idempotency-Key</code> нужен отдельный сценарий параллельного in-flight столкновения, если последовательный повтор уже проверен?',
        options: [
          'Чтобы прогреть кэш CPU перед следующим тестом.',
          'Чтобы проверить работу сериализатора JSON.',
          'Чтобы убедиться, что защита держится на UNIQUE-ограничении в БД, а не на уязвимом «SELECT, потом INSERT», который пропустит два одновременных запроса.',
          'Чтобы проверить истечение TTL ключа через 24 часа.'
        ],
        answer: 2,
        explanation: 'Проверка SELECT-before-INSERT прекрасно работает на последовательных запросах и гарантированно даёт двойное списание при параллельном сетевом ретрае.'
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
