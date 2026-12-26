window.QA_LESSONS['25-property-based-and-fuzz-testing'] = {
  lead: 'Человек и ИИ проверяют «аккуратные» примеры: суммы по 1000, валидный UTF-8 и два товара в корзине. В продакшен прилетают пустые байты, копеечные хвосты деления и сломанный порядок операций. Разбираем Property-Based Testing на Go rapid и встроенный Go Fuzzing (testing.F) с автоматическим сжатием контрпримеров.',
  html: `
    <section class="lesson-section">
      <h2 id="beyond-example-tests">Потолок тестов на примерах: почему баги живут между кейсами</h2>
      <p>Обычный table-driven тест проверяет 5–10 заранее придуманных точек. Проблема в том, что пространство входов даже у простой функции распределения платежа по позициям счёта огромно: 1 позиция или 97 позиций, сумма 1 копейка, нулевые цены, переполнение <code>int64</code>, дубликаты ключей. Ни инженер, ни ИИ не переберут руками комбинацию «3 позиции с весами 1, 1, 1 и суммой 100 + скидка 100%».</p>
      <p><strong>Property-Based Testing (PBT)</strong> и <strong>Fuzzing</strong> переворачивают задачу. Вместо описания конкретных пар «вход → выход» вы формулируете <em>общее свойство (инвариант)</em>, которое обязано выполняться на любых допустимых входах, а генератор прогоняет сотни или миллионы вариантов. Если находится сбой, алгоритм сжатия (shrinking) сводит огромный случайный вход к минимальному контрпримеру — например, к массиву из двух чисел <code>[0, 1]</code>.</p>

      <div class="widget-card" id="pbtFuzzFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Механика Property-Based Testing (rapid) и Go Fuzzing</div>
            <div class="widget-subtitle">Выберите узел кликом или клавишей Enter, чтобы разобрать роль генератора, shrinking и crash-корпуса</div>
          </div>
          <span class="badge badge-cobalt">PBT · Fuzz Engine</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Цикл работы Property-Based Testing и Go Fuzzing от генерации входов до регрессионного корпуса">
              <defs>
                <marker id="qa25Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПОИСК КОНТРПРИМЕРА</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">МИНИМИЗАЦИЯ И ФИКСАЦИЯ В РЕПО</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa25Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa25Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa25Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa25Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa25Arrow)" />
              </g>

              <g class="svg-node active" data-node="gen" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Генератор / Mutator</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">структуры или байты</text>
              </g>

              <g class="svg-node" data-node="guidance" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Coverage Feedback</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">новые ветки в fuzz</text>
              </g>

              <g class="svg-node" data-node="property" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Проверка свойства (Invariant / No Panic)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">сумма сохранена · round-trip · нет паники</text>
              </g>

              <g class="svg-node" data-node="shrink" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Shrinking</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">сжатие сбоя до минимума</text>
              </g>

              <g class="svg-node" data-node="corpus" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. testdata/fuzz</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">сохранение crash-кейса</text>
              </g>

              <g class="svg-node" data-node="regress" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Вечный детерминированный регресс в CI</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">обычный go test прогоняет корпус за миллисекунды</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="pbtFuzzInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="five-property-patterns">Пять шаблонов свойств, которые закрывают 90% бизнес-логики</h2>
      <p>Самый частый барьер при старте с PBT — вопрос «какое свойство придумать, чтобы не переписать саму функцию внутри теста?». Скотт Влашин (Scott Wlaschin) свёл большинство полезных свойств к пяти простым паттернам:</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Шаблон свойства</th>
              <th>Формула проверки</th>
              <th>Где срабатывает лучше всего</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Round-trip (Туда и обратно)</strong></td>
              <td class="mono">decode(encode(x)) == x</td>
              <td>Сериализаторы, парсеры токенов, курсоры пагинации, сжатие, шифрование, конвертеры DTO ↔ Domain.</td>
            </tr>
            <tr>
              <td><strong>2. Сохранение инварианта</strong></td>
              <td class="mono">sum(parts) == total &amp;&amp; each &gt;= 0</td>
              <td>Биллинг, сплит платежей, распределение скидок, переводы между счетами, сортировка (длина и элементы сохранены).</td>
            </tr>
            <tr>
              <td><strong>3. Идемпотентность</strong></td>
              <td class="mono">f(f(x)) == f(x)</td>
              <td>Нормализация телефонов и адресов, ретраи обработчика событий, применение миграций и фильтров.</td>
            </tr>
            <tr>
              <td><strong>4. Оракул (Test Oracle)</strong></td>
              <td class="mono">fastImpl(x) == naiveReference(x)</td>
              <td>Оптимизированный алгоритм против простого эталона (поиск по индексу против полного перебора, новый кэш против простой map).</td>
            </tr>
            <tr>
              <td><strong>5. Монотонность и коммутативность</strong></td>
              <td class="mono">a &lt;= b =&gt; fee(a) &lt;= fee(b)</td>
              <td>Тарифные сетки, расчёт стоимости доставки, агрегация метрик (результат не зависит от порядка батчей).</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="rapid-in-go">Практика на <code>pgregory.net/rapid</code>: инварианты и state-machine</h2>
      <p>В экосистеме Go библиотека <code>pgregory.net/rapid</code> стала стандартом для Property-Based Testing: у неё встроенный автоматический shrinking без ручного написания шринкеров и удобная поддержка проверки конечных автоматов (State Machine Testing).</p>
      <p>Разберём реальную задачу: нужно пропорционально распределить общую скидку <code>discountCents</code> между позициями корзины в копейках. Главные инварианты: сумма скидок по позициям равна исходной скидке (ни одной потерянной копейки), ни одна позиция не получает скидку больше своей цены, а результат всегда неотрицательный.</p>

      <pre><code>package billing_test

import (
    "testing"
    "pgregory.net/rapid"
)

func TestAllocateDiscount_Properties(t *testing.T) {
    rapid.Check(t, func(t *rapid.T) {
        // Генерируем 1..25 позиций с ценой от 0 до 500_000 копеек
        prices := rapid.SliceOfN(rapid.Int64Range(0, 500_000), 1, 25).Draw(t, "prices")
        var total int64
        for _, p := range prices {
            total += p
        }
        discount := rapid.Int64Range(0, total).Draw(t, "discount")

        shares := AllocateDiscount(prices, discount)

        // Инвариант 1: длина совпадает
        if len(shares) != len(prices) {
            t.Fatalf("len mismatch: got %d, want %d", len(shares), len(prices))
        }

        // Инвариант 2 и 3: 0 &lt;= share[i] &lt;= price[i], сумма равна discount
        var allocated int64
        for i, s := range shares {
            if s &lt; 0 || s &gt; prices[i] {
                t.Fatalf("invalid share[%d]=%d for price=%d", i, s, prices[i])
            }
            allocated += s
        }
        if allocated != discount {
            t.Fatalf("conservation violated: allocated=%d, discount=%d", allocated, discount)
        }
    })
}</code></pre>

      <p>Если в <code>AllocateDiscount</code> забыть распределить остаток от деления или пропустить случай <code>total == 0</code>, <code>rapid</code> за долю секунды найдёт сбой на случайном массиве из 17 позиций, а затем автоматически сожмёт его до минимального контрпримера вроде <code>prices=[1, 1], discount=1</code>. Причём <code>rapid</code> печатает <code>-rapid.seed=...</code>, чтобы воспроизвести ровно этот прогон одной командой.</p>

      <h3>State-Machine тестирование в <code>rapid</code> для кэшей и хранилищ</h3>
      <p>Ещё сильнее <code>rapid</code> раскрывается на stateful-компонентах (LRU-кэш, локальный индекс, in-memory брокер, конечный автомат заказа). Вы описываете набор действий (<code>Put</code>, <code>Get</code>, <code>Delete</code>, <code>Expire</code>) и эталонную простую модель на обычной Go <code>map</code>. Генератор запускает случайные последовательности из 50–100 шагов и после каждого шага сверяет реальный компонент с моделью. При обнаружении расхождения <code>rapid</code> сжимает не только входные значения, но и саму цепочку вызовов — часто сводя 40 шагов к трём командам <code>Put → Delete → Get</code>.</p>

      <pre><code>type cacheMachine struct {
    sut   *LRUCache      // тестируемая реализация с вытеснением
    model map[string]int // простая эталонная модель
}

func (m *cacheMachine) Put(t *rapid.T) {
    k := rapid.SampledFrom([]string{"a", "b", "c", "d"}).Draw(t, "key")
    v := rapid.IntRange(0, 100).Draw(t, "val")
    m.sut.Put(k, v)
    m.model[k] = v
}

func (m *cacheMachine) Delete(t *rapid.T) {
    k := rapid.SampledFrom([]string{"a", "b", "c", "d"}).Draw(t, "key")
    m.sut.Delete(k)
    delete(m.model, k)
}

func (m *cacheMachine) Check(t *rapid.T) {
    // После каждого шага любой ключ, оставшийся в кэше, обязан совпадать с моделью
    for k, want := range m.model {
        if got, ok := m.sut.Get(k); ok &amp;&amp; got != want {
            t.Fatalf("stale value for %q: got %d, want %d", k, got, want)
        }
    }
}

func TestLRUCache_StateMachine(t *testing.T) {
    rapid.Check(t, rapid.Run(&amp;cacheMachine{sut: NewLRUCache(3), model: map[string]int{}}))
}</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="go-native-fuzzing">Встроенный Go Fuzzing (<code>testing.F</code>): парсеры и границы</h2>
      <p>Начиная с Go 1.18 фаззинг встроен прямо в стандартный тулчейн <code>go test</code>. В отличие от <code>rapid</code>, который строит структурированные доменные объекты, Go Fuzzing работает на уровне сырых байтов и примитивов, используя <strong>coverage-guided мутации</strong>: движок отслеживает, какие базовые блоки кода задела новая мутация, и развивает входы, открывающие новые ветки.</p>
      <p>Фаззинг обязателен для всего, что принимает недоверенный ввод: парсеры заголовков, вебхуки, фильтры поисковых запросов, кастомные бинарные протоколы, разбор CSV/JSON/URL.</p>

      <pre><code>package webhook_test

import (
    "encoding/json"
    "testing"
)

func FuzzParsePartnerEvent(f *testing.F) {
    // 1. Seed-корпус: базовые валидные и пограничные примеры
    f.Add([]byte("{\"id\":\"evt_1\",\"amount\":100,\"currency\":\"RUB\"}"))
    f.Add([]byte("{}"))
    f.Add([]byte("{\"id\":\"\",\"amount\":-1}"))

    // 2. Fuzz target: обязан НЕ паниковать и держать round-trip на валидных событиях
    f.Fuzz(func(t *testing.T, raw []byte) {
        if len(raw) &gt; 1&lt;&lt;20 { // отсекаем гигантский OOM-шум выше 1 МБ
            return
        }
        ev, err := ParsePartnerEvent(raw)
        if err != nil {
            return // ошибка на мусоре — нормальное поведение
        }

        // На любом принятом событии проверяем инварианты и round-trip
        if ev.ID == "" || ev.Amount &lt; 0 {
            t.Fatalf("accepted invalid event: %+v", ev)
        }
        encoded, err := json.Marshal(ev)
        if err != nil {
            t.Fatalf("marshal failed for valid event: %v", err)
        }
        ev2, err := ParsePartnerEvent(encoded)
        if err != nil || ev2 != ev {
            t.Fatalf("round-trip broken: %+v != %+v (err=%v)", ev, ev2, err)
        }
    })
}</code></pre>

      <p>Запуск фаззера в локальной сессии или в ночной джобе CI: <code>go test -fuzz=FuzzParsePartnerEvent -fuzztime=60s ./...</code>. Когда фаззер находит панику (например, срез <code>s[:4]</code> на строке длиной 2 байта) или нарушение инварианта, он автоматически сохраняет минимизированный вход в файл <code>testdata/fuzz/FuzzParsePartnerEvent/&lt;hash&gt;</code>. Коммитите этот файл в git — и при каждом обычном <code>go test ./...</code> в PR он будет запускаться как мгновенный регрессионный тест.</p>
    </section>

    <section class="lesson-section">
      <h2 id="pbt-budget-sim">Симулятор охвата пространства входов и бюджета CI</h2>
      <p>Настройте профиль компонента и бюджет проверок: симулятор покажет, какую долю угловых багов реально покрывают только примеры, что добавляет <code>rapid</code> на каждом PR и сколько минут фаззинга имеет смысл вынести в ночной прогон.</p>

      <div class="widget-card" id="pbtBudgetCalc">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор «Примеры против rapid PBT и Go Fuzzing»</div>
            <div class="widget-subtitle">Оценка вероятности найти скрытый краевой баг и бюджета времени в PR / Nightly CI</div>
          </div>
          <span class="badge badge-accent">Coverage Space Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="pbtPresets">
            <button type="button" class="preset-btn active" data-preset="examples-only">Только 8 примеров руками</button>
            <button type="button" class="preset-btn" data-preset="rapid-pr">Примеры + rapid в PR</button>
            <button type="button" class="preset-btn" data-preset="parser-fuzz">Парсер: PR corpus + Nightly Fuzz</button>
            <button type="button" class="preset-btn" data-preset="core-max">Платёжное ядро (PBT + State + Fuzz)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Ветвлений и комбинаций в логике (сложность)</span>
                <span class="calc-field-val" id="branchVal">18 веток</span>
              </span>
              <input type="range" id="branchInput" min="4" max="40" step="2" value="18" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество ручных примеров в table-driven</span>
                <span class="calc-field-val" id="exVal">8 примеров</span>
              </span>
              <input type="range" id="exInput" min="2" max="30" step="2" value="8" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Прогонов <code>rapid.Check</code> на тест в PR</span>
                <span class="calc-field-val" id="rapidRunsVal">0 прогонов</span>
              </span>
              <input type="range" id="rapidRunsInput" min="0" max="500" step="50" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Бюджет <code>-fuzztime</code> в ночном прогоне</span>
                <span class="calc-field-val" id="fuzzSecVal">0 сек</span>
              </span>
              <input type="range" id="fuzzSecInput" min="0" max="300" step="30" value="0" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="seedCorpusToggle" />
              <span>Сохраняется <code>testdata/fuzz</code> seed/crash-корпус в git</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="stateMachineToggle" />
              <span>Есть State-Machine проверка против простой модели</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Шанс поймать угловой баг</div>
              <div class="metric-value" id="edgeCatchVal">36%</div>
              <div class="metric-hint" id="edgeCatchHint">Много непокрытых комбинаций</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Защита парсера от паник</div>
              <div class="metric-value" id="panicShieldVal">24%</div>
              <div class="metric-hint" id="panicShieldHint">Битый ввод не проверяется</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время в PR-гейте</div>
              <div class="metric-value" id="prTimeVal">0.2 с</div>
              <div class="metric-hint" id="prTimeHint">Мгновенно</div>
            </div>
          </div>

          <div class="bar-rows" id="pbtBars"></div>
          <div class="calc-verdict" id="pbtVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="pbt-vs-fuzz-tabs">Где окупается PBT, где Fuzzing, а где хватит примеров</h2>
      <p>Не нужно переводить весь репозиторий на генеративные тесты: на простом CRUD-маппинге PBT только усложнит чтение. Выберите профиль кода на вкладках ниже, чтобы подобрать правильный инструмент.</p>

      <div class="widget-card" id="pbtChoiceTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Матрица выбора: Examples vs rapid PBT vs Go Fuzzing</div>
            <div class="widget-subtitle">Точное попадание инструмента в класс дефектов</div>
          </div>
          <span class="badge badge-violet">Tool Fit</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="examples">Table-Driven примеры</button>
            <button type="button" class="tab-btn" data-tab="rapid">Go rapid (PBT)</button>
            <button type="button" class="tab-btn" data-tab="fuzz">Go Fuzzing (testing.F)</button>
          </div>

          <div class="tab-panel active" data-panel="examples">
            <p><strong>Когда брать:</strong> конкретные бизнес-сценарии из тикета, тексты ошибок, коды HTTP, фиксация регрессии по известному инциденту.</p>
            <p><strong>Сильная сторона:</strong> работают как живая документация. Новый инженер за 10 секунд читает таблицу и понимает, что заказ на 1000 со скидкой 10% даёт 900.</p>
          </div>

          <div class="tab-panel" data-panel="rapid">
            <p><strong>Когда брать:</strong> биллинг, распределение сумм, расписания и интервалы дат, алгоритмы маршрутизации, кэши, синхронизация состояний, конвертеры сложных структур.</p>
            <p><strong>Сильная сторона:</strong> генерирует валидные доменные структуры со сложными связями между полями и мгновенно сжимает найденный сбой до минимального примера.</p>
          </div>

          <div class="tab-panel" data-panel="fuzz">
            <p><strong>Когда брать:</strong> любой вход с внешней границы — JSON/Protobuf/CSV/SQL-фильтры, JWT-парсеры, регулярные выражения, распаковка архивов, HTTP-заголовки.</p>
            <p><strong>Сильная сторона:</strong> мутации с обратной связью по покрытию находят index-out-of-range паники, битый UTF-8, бесконечные циклы и обходы валидации, о которых человек никогда не подумает.</p>
          </div>
        </div>
      </div>

      <h3 id="pbt-traps-heading">Четыре ловушки при внедрении PBT и фаззинга</h3>
      <div class="accordion-list" id="pbtTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>1. Переписывание реализации внутри свойства</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если в <code>rapid.Check</code> написать ту же самую сложную формулу, что и в тестируемой функции, вы получите быструю тавтологию на 100 итерациях. Свойство должно быть <em>проще и независимее</em> реализации: проверка суммы, границ, round-trip или сверка с наивным оракулом.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>2. Генератор отбрасывает 95% входов через <code>Filter</code></span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если генерировать два случайных числа и фильтровать <code>start &lt; end</code> с узким условием, генератор тратит время впустую и падает по лимиту отбракованных попыток. Стройте валидные данные конструктивно: сначала <code>start</code>, затем <code>duration := rapid.Int64Range(1, 3600)</code> и <code>end := start + duration</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>3. Долгий <code>-fuzz</code> прямо в PR-гейте</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Запускать 5-минутный фаззинг на каждый коммит в PR — прямой путь сломать скорость CI и получить непредсказуемые падения. В PR гоняйте обычный <code>go test ./...</code> (он мгновенно прогоняет весь сохранённый <code>testdata/fuzz</code>), а <code>-fuzztime=2m</code> запускайте в ночном пайплайне или локально при правке парсера.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>4. Тестирование с базой внутри 500 итераций rapid</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>PBT рассчитан на чистое функциональное ядро без I/O (сотни запусков за десятки миллисекунд). Если засунуть в каждую итерацию сетевой запрос или <code>TRUNCATE</code> в PostgreSQL, тест растянется на минуты. Выносите расчёты и парсинг в чистые функции — тогда <code>rapid</code> отработает за 20 мс.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите верную стратегию для каждого инженерного сценария.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: одно свойство на <code>rapid</code> и один фазз-тест</div>
        <p>Выберите в своём Go-проекте две точки: (1) чистую расчётную функцию (скидки, интервалы, сортировка, квоты) и добавьте к ней 1 тест на <code>rapid.Check</code> с проверкой сохранения инварианта; (2) внешний парсер строки/JSON/фильтра и напишите <code>Fuzz...</code> с запуском <code>-fuzztime=30s</code>. Запишите в заметки найденные краевые случаи или подтверждённые свойства.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Go Official Docs — «Tutorial: Getting Started with Fuzzing»</strong> — официальное руководство по <code>testing.F</code>, seed-корпусу и формату файлов в <code>testdata/fuzz</code>.</li>
        <li><strong>Scott Wlaschin — «Choosing Properties for Property-Based Testing»</strong> — классическая шпаргалка по пяти универсальным шаблонам свойств.</li>
        <li><strong>Gregory Petrosyan — «pgregory.net/rapid Documentation»</strong> — справочник по генераторам, автоматическому shrinking и <code>rapid.StateMachine</code> в Go.</li>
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

    /* 1. Interactive PBT/Fuzz Diagram */
    const pbtNodes = {
      gen: {
        title: '1. Генератор структур (rapid) или мутатор байтов (Go Fuzz)',
        badge: 'Старт цикла',
        desc: 'rapid синтезирует валидные Go-структуры по вашим правилам (срезы, диапазоны, даты), а Go Fuzz мутирует байты из seed-корпуса: меняет биты, дублирует фрагменты, вставляет спецсимволы.',
        leftLabel: 'Что даёт rapid',
        leftVal: 'Попадание глубоко в бизнес-логику без траты 99% попыток на синтаксически битый мусор.',
        rightLabel: 'Что даёт Go Fuzz',
        rightVal: 'Агрессивный поиск паник, битого UTF-8 и неожиданных границ байтов в парсерах.'
      },
      guidance: {
        title: '2. Обратная связь по покрытию (Coverage-Guided Feedback)',
        badge: 'Движок Go 1.18+',
        desc: 'Go-компилятор инструментирует код счётчиками ветвлений. Если мутированный вход открыл ранее не посещённую ветку if/switch, фаззер сохраняет его в рабочий корпус и развивает дальше.',
        leftLabel: 'Зачем нужен seed-корпус',
        leftVal: 'Хорошие начальные примеры через f.Add резко ускоряют выход фаззера за пределы первого парсера заголовка.',
        rightLabel: 'Чего избегать',
        rightVal: 'Случайности внутри самой целевой функции (time.Now, rand) — они сбивают обратную связь фаззера.'
      },
      property: {
        title: '3. Проверка свойства (Invariant / Round-Trip / No Panic)',
        badge: 'Оракул качества',
        desc: 'На каждом сгенерированном входе проверяется общее правило: отсутствие паники, сохранение суммы копеек, обратимость encode/decode или совпадение с простой эталонной моделью.',
        leftLabel: 'Хорошее свойство',
        leftVal: 'Короче реализации, не дублирует её формулу и формулируется языком домена.',
        rightLabel: 'Типичная ошибка',
        rightVal: 'Проверять только «не упало с ошибкой» без валидации инварианта на принятом результате.'
      },
      shrink: {
        title: '4. Автоматическое сжатие контрпримера (Shrinking)',
        badge: 'Экономия часов отладки',
        desc: 'Первый найденный сбой часто огромен: срез из 24 чисел или 800 байт мусора. Движок последовательно упрощает вход, пока тест всё ещё падает, и выдаёт минимальный случай вроде [0, 1] или «\\x00».',
        leftLabel: 'Как работает в rapid',
        leftVal: 'Встроено на уровне потока случайных бит (Hypothesis-style): не нужно писать отдельные шринкеры.',
        rightLabel: 'Как работает в Go Fuzz',
        rightVal: 'Минимизирует байтовый срез перед записью в testdata/fuzz.'
      },
      corpus: {
        title: '5. Сохранение crash-кейса в testdata/fuzz',
        badge: 'Артефакт в git',
        desc: 'Найденный фаззером сбой записывается в текстовый файл корпуса. Для rapid можно зафиксировать найденный контрпример как обычный кейс в table-driven тесте.',
        leftLabel: 'Зачем коммитить корпус',
        leftVal: 'Чтобы найденный баг стал постоянным быстрым регрессионным тестом для всех коллег и агентов.',
        rightLabel: 'Гигиена репозитория',
        rightVal: 'Хранить в git только полезные seed-файлы и реальные crash-кейсы, а кэш оставлять в $GOCACHE.'
      },
      regress: {
        title: '6. Вечный детерминированный регресс в CI',
        badge: 'PR Gate · миллисекунды',
        desc: 'В обычном CI запускается go test ./... без флага -fuzz: все файлы testdata/fuzz прогоняются детерминированно за миллисекунды, а rapid.Check отрабатывает 100 итераций за доли секунды.',
        leftLabel: 'Распределение по времени',
        leftVal: 'PR-гейт: corpus + rapid (100 прогонов). Nightly CI: -fuzztime=2m..5m по критическим парсерам.',
        rightLabel: 'Итог для команды',
        rightVal: 'Нет флейков в PR, но есть постоянный поиск неизвестных краевых багов.'
      }
    };

    const inspectorEl = rootEl.querySelector('#pbtFuzzInspector');
    const svgNodes = rootEl.querySelectorAll('#pbtFuzzFlowWidget .svg-node');

    function selectPbtNode(key) {
      const d = pbtNodes[key] || pbtNodes.gen;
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
      n.addEventListener('click', () => selectPbtNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPbtNode(n.dataset.node);
        }
      });
    });
    selectPbtNode('gen');

    /* 2. Interactive PBT & Fuzz Budget Simulator */
    const presets = {
      'examples-only': { branch: 18, ex: 8, rapid: 0, fuzz: 0, corpus: false, sm: false },
      'rapid-pr': { branch: 18, ex: 8, rapid: 150, fuzz: 0, corpus: false, sm: false },
      'parser-fuzz': { branch: 24, ex: 10, rapid: 100, fuzz: 180, corpus: true, sm: false },
      'core-max': { branch: 28, ex: 12, rapid: 250, fuzz: 240, corpus: true, sm: true }
    };

    const branchInput = rootEl.querySelector('#branchInput');
    const exInput = rootEl.querySelector('#exInput');
    const rapidRunsInput = rootEl.querySelector('#rapidRunsInput');
    const fuzzSecInput = rootEl.querySelector('#fuzzSecInput');
    const seedCorpusToggle = rootEl.querySelector('#seedCorpusToggle');
    const stateMachineToggle = rootEl.querySelector('#stateMachineToggle');

    const branchVal = rootEl.querySelector('#branchVal');
    const exVal = rootEl.querySelector('#exVal');
    const rapidRunsVal = rootEl.querySelector('#rapidRunsVal');
    const fuzzSecVal = rootEl.querySelector('#fuzzSecVal');

    const edgeCatchVal = rootEl.querySelector('#edgeCatchVal');
    const edgeCatchHint = rootEl.querySelector('#edgeCatchHint');
    const panicShieldVal = rootEl.querySelector('#panicShieldVal');
    const panicShieldHint = rootEl.querySelector('#panicShieldHint');
    const prTimeVal = rootEl.querySelector('#prTimeVal');
    const prTimeHint = rootEl.querySelector('#prTimeHint');
    const barsEl = rootEl.querySelector('#pbtBars');
    const verdictEl = rootEl.querySelector('#pbtVerdict');
    const presetBtns = rootEl.querySelectorAll('#pbtPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updatePbtCalc() {
      const branches = Number(branchInput.value);
      const examples = Number(exInput.value);
      const rapidRuns = Number(rapidRunsInput.value);
      const fuzzSec = Number(fuzzSecInput.value);
      const hasCorpus = seedCorpusToggle.checked;
      const hasSM = stateMachineToggle.checked;

      branchVal.textContent = `${branches} ${pluralRu(branches, ['ветка', 'ветки', 'веток'])}`;
      exVal.textContent = `${examples} ${pluralRu(examples, ['пример', 'примера', 'примеров'])}`;
      rapidRunsVal.textContent = `${rapidRuns} ${pluralRu(rapidRuns, ['прогон', 'прогона', 'прогонов'])}`;
      fuzzSecVal.textContent = `${fuzzSec} сек`;

      const exScore = Math.min(48, Math.round((examples / Math.max(6, branches * 0.7)) * 38));
      const rapidBoost = rapidRuns > 0 ? Math.min(38, Math.round(14 + Math.log2(rapidRuns / 25 + 1) * 7.5)) : 0;
      const smBoost = hasSM ? 14 : 0;
      const fuzzEdgeBoost = fuzzSec > 0 ? Math.min(18, Math.round(6 + Math.sqrt(fuzzSec) * 0.8)) : 0;

      const edgeCatch = clamp(exScore + rapidBoost + smBoost + Math.round(fuzzEdgeBoost * 0.5) - Math.round((branches - 12) * 0.4), 16, 96);
      const panicShield = clamp(
        Math.round(16 + examples * 0.9 + (fuzzSec > 0 ? 34 + Math.min(28, fuzzSec * 0.14) : 0) + (hasCorpus ? 14 : 0) + (rapidRuns > 0 ? 8 : 0)),
        15,
        98
      );
      const regressionLock = clamp(
        Math.round(35 + examples * 1.4 + (hasCorpus ? 30 : 0) + (rapidRuns > 0 ? 12 : 0)),
        20,
        96
      );

      // PR time: examples + rapid + corpus replay (fuzz itself is nightly!)
      const prSec = Math.max(0.1, examples * 0.01 + rapidRuns * 0.004 + (hasSM ? 0.35 : 0) + (hasCorpus ? 0.15 : 0));

      edgeCatchVal.textContent = `${edgeCatch}%`;
      edgeCatchHint.textContent =
        edgeCatch >= 78
          ? 'Сильное покрытие скрытых комбинаций'
          : edgeCatch >= 52
          ? 'Часть угловых сочетаний останется скрытой'
          : 'Примеры закрывают лишь очевидные точки';

      panicShieldVal.textContent = `${panicShield}%`;
      panicShieldHint.textContent =
        panicShield >= 75
          ? 'Парсер готов к враждебному вводу'
          : panicShield >= 45
          ? 'Базовая защита — не хватает фаззинга'
          : 'Риск паники на неожиданном payload';

      prTimeVal.textContent = `${prSec.toFixed(1)} с`;
      prTimeHint.textContent =
        prSec <= 2.5
          ? 'Мгновенный сигнал в PR (фазз в nightly)'
          : 'Терпимо, но проверьте отсутствие I/O в rapid';

      const rows = [
        { label: 'Охват угловых комбинаций', val: edgeCatch, note: `${edgeCatch}%` },
        { label: 'Защита от паник (Fuzz)', val: panicShield, note: `${panicShield}%` },
        { label: 'Фиксация регрессий', val: regressionLock, note: `${regressionLock}/100` },
        { label: 'Скорость PR-гейта', val: clamp(Math.round(100 - prSec * 12), 20, 99), note: `${prSec.toFixed(1)} с` }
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
      if (rapidRuns === 0 && fuzzSec === 0) {
        verdict = `<strong>Только ручные примеры:</strong> при ${branches} ${pluralRu(branches, ['ветке', 'ветках', 'ветках'])} сложности ${examples} ${pluralRu(examples, ['кейс закрывает', 'кейса закрывают', 'кейсов закрывают'])} лишь ~${edgeCatch}% угловых комбинаций. Добавьте 100–150 прогонов <code>rapid.Check</code> на ключевые инварианты — это займёт меньше секунды в PR.`;
      } else if (fuzzSec > 0 && !hasCorpus) {
        verdict = `<strong>Фаззинг без сохранённого корпуса:</strong> ночной прогон на ${fuzzSec} сек ищет баги, но без коммита <code>testdata/fuzz</code> найденные сбои не защитят будущие PR. Включите фиксацию корпуса в git.`;
      } else if (edgeCatch >= 78 && panicShield >= 75) {
        verdict = `<strong>Сбалансированный генеративный контур:</strong> ${rapidRuns} ${pluralRu(rapidRuns, ['прогон', 'прогона', 'прогонов'])} <code>rapid</code> и реплей корпуса укладываются в ${prSec.toFixed(1)} с в PR, а ночной фаззинг (${fuzzSec} сек) добивает редкие паники.`;
      } else {
        verdict = `<strong>Хорошая база (${edgeCatch}% по комбинациям):</strong> для максимального эффекта на сложных расчётах и парсерах ${rapidRuns === 0 ? 'добавьте 100–200 итераций rapid' : fuzzSec === 0 ? 'добавьте ночной Go Fuzz на 60–180 сек для внешних парсеров' : 'рассмотрите State-Machine модель для stateful-логики'}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [branchInput, exInput, rapidRunsInput, fuzzSecInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updatePbtCalc();
      });
    });
    [seedCorpusToggle, stateMachineToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updatePbtCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        branchInput.value = p.branch;
        exInput.value = p.ex;
        rapidRunsInput.value = p.rapid;
        fuzzSecInput.value = p.fuzz;
        seedCorpusToggle.checked = p.corpus;
        stateMachineToggle.checked = p.sm;
        updatePbtCalc();
      });
    });
    updatePbtCalc();

    /* 3. Choice Tabs */
    const tabBtns = rootEl.querySelectorAll('#pbtChoiceTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#pbtChoiceTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#pbtTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 scenario questions, answers balanced across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы пишете сериализатор курсора пагинации <code>EncodeCursor</code> / <code>DecodeCursor</code>. Какой шаблон свойства для <code>rapid</code> даст максимум пользы при минимуме кода?',
        options: [
          'Проверить, что закодированная строка всегда длиннее 10 символов.',
          'Round-trip: для любой сгенерированной структуры курсора <code>DecodeCursor(EncodeCursor(c))</code> возвращает исходный <code>c</code> без ошибки.',
          'Скопировать алгоритм base64 внутрь теста и сравнить байты.',
          'Проверить 2 жёстко заданных курсора с ID 1 и 2.'
        ],
        answer: 1,
        explanation: 'Round-trip проверяет потерю полей, экранирование разделителей, таймзоны и переполнение типов на сотнях разнообразных структур сразу.'
      },
      {
        q: '2. Зачем в Property-Based Testing нужен механизм сжатия (shrinking)?',
        options: [
          'Чтобы уменьшать размер бинарного файла Go после сборки.',
          'Чтобы сжимать HTTP-трафик между сервисами.',
          'Чтобы автоматически упростить огромный случайный вход, вызвавший сбой, до минимального понятного контрпримера.',
          'Чтобы ускорить компиляцию пакета в CI.'
        ],
        answer: 2,
        explanation: 'Разбираться со сбоем на массиве из 30 случайных чисел тяжело; shrinking сводит его к минимальному случаю вроде [1, 1], где причина бага видна за секунду.'
      },
      {
        q: '3. Как правильно встроить Go Fuzzing (<code>testing.F</code>) в CI, чтобы не замедлять каждый PR?',
        options: [
          'Запускать <code>-fuzztime=10m</code> синхронно на каждый коммит в PR.',
          'Вообще не коммитить файлы из <code>testdata/fuzz</code>, чтобы не засорять git.',
          'Подменить фаззинг случайным <code>math/rand</code> без фиксации seed.',
          'В PR гонять обычный <code>go test ./...</code> (мгновенный реплей <code>testdata/fuzz</code>), а долгий <code>-fuzztime</code> запускать в ночном пайплайне.'
        ],
        answer: 3,
        explanation: 'Обычный go test воспроизводит весь seed и crash-корпус детерминированно за миллисекунды, а ночной фаззер ищет новые краевые случаи без торможения PR.'
      },
      {
        q: '4. В функции распределения скидки <code>AllocateDiscount(prices, discount)</code> нужно проверить, что деньги не «теряются» при округлении. Какое свойство выбрать?',
        options: [
          'Сохранение инварианта: сумма выданных долей строго равна <code>discount</code>, и каждая доля лежит в диапазоне <code>[0, price[i]]</code>.',
          'Коммутативность HTTP-заголовков.',
          'Сравнение времени работы функции с <code>time.Sleep(1ms)</code>.',
          'Проверка, что функция не возвращает <code>nil</code> для пустого среза.'
        ],
        answer: 0,
        explanation: 'Инвариант сохранения суммы и границ не дублирует формулу деления, но мгновенно ловит потерянные копейки и отрицательные скидки.'
      },
      {
        q: '5. Вы тестируете кастомный in-memory LRU-кэш с TTL и методом <code>Delete</code>. Какой подход поймает редкие баги порядка операций лучше всего?',
        options: [
          'Один тест: <code>Put("a", 1)</code> → <code>Get("a") == 1</code>.',
          'Скриншот-тест страницы админки в Playwright.',
          'State-Machine тестирование в <code>rapid</code>: случайные цепочки из <code>Put/Get/Delete/Tick</code> сверяются после каждого шага с простой эталонной <code>map</code>.',
          'Мокирование внутренней связной очереди кэша.'
        ],
        answer: 2,
        explanation: 'Сверка stateful-компонента с простой эталонной моделью на случайных последовательностях операций находит скрытые дефекты перестроения списков и истечения ключей.'
      },
      {
        q: '6. Фаззер <code>FuzzParseFilter</code> нашёл вход из 7 байт, который роняет парсер с <code>index out of range</code>, и сохранил файл в <code>testdata/fuzz/FuzzParseFilter/</code>. Что нужно сделать после починки бага?',
        options: [
          'Оставить файл в <code>testdata/fuzz/</code> и закоммитить его в репозиторий вместе с фиксом.',
          'Удалить файл, чтобы в репозитории не оставалось «сломанных» примеров.',
          'Переименовать фазз-тест, чтобы Go пропустил старый корпус.',
          'Повысить лимит памяти CI-раннера.'
        ],
        answer: 0,
        explanation: 'Закоммиченный файл crash-корпуса превращает найденный фаззером баг в постоянный быстрый регрессионный тест.'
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
