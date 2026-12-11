
// ToDo・教科フォルダ・期限の日付

const STORAGE_KEY = 'class-todo-items-v1';
const FOLDER_STORAGE_KEY = 'class-todo-folders-v1';

const DEFAULT_FOLDERS = [
  'すべて',
  '国語',
  '数学',
  '英語',
  '理科',
  '社会',
  'その他'
];

// HTMLの要素を取得
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const subjectSelect = document.getElementById('subject-select');
const dueDateInput = document.getElementById('due-date');
const folderList = document.getElementById('folder-list');
const addFolderButton = document.getElementById('add-folder-button');
const todayDate = document.getElementById('today-date');

// 保存されているデータを読み込む
let todos = loadTodos();
let folders = loadFolders();

let selectedFolder = 'すべて';

// 最初に実行する処理
showTodayDate();
renderFolders();
renderSubjectOptions();
render();


// 今日の日付を表示する
function showTodayDate() {
  todayDate.textContent = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }).format(new Date());
}


// ToDoを読み込む
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored)
      ? stored.map(todo => ({
          ...todo,
          completed: Boolean(todo.completed),
          subject: todo.subject || 'その他',
          dueDate: todo.dueDate || ''
        }))
      : [];

  } catch {
    return [];
  }
}


// 教科フォルダを読み込む
function loadFolders() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(FOLDER_STORAGE_KEY) || 'null'
    );

    const result = Array.isArray(stored)
      ? stored
      : DEFAULT_FOLDERS;

    return [
      ...new Set([
        'すべて',
        ...result.filter(name => name !== 'すべて')
      ])
    ];

  } catch {
    return [...DEFAULT_FOLDERS];
  }
}


// 教科フォルダを保存する
function saveFolders() {
  localStorage.setItem(
    FOLDER_STORAGE_KEY,
    JSON.stringify(folders)
  );
}


// ToDoを保存して画面を更新する
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
  renderFolders();
}


// 教科選択欄を作る
function renderSubjectOptions() {
  subjectSelect.replaceChildren();

  folders
    .filter(name => name !== 'すべて')
    .forEach(name => {
      const option = document.createElement('option');

      option.value = name;
      option.textContent = name;

      subjectSelect.append(option);
    });

  // 教科がない場合は「その他」を表示
  if (!subjectSelect.options.length) {
    const option = document.createElement('option');

    option.value = 'その他';
    option.textContent = 'その他';

    subjectSelect.append(option);
  }
}


// 教科フォルダのボタンを表示する
function renderFolders() {
  folderList.replaceChildren();

  folders.forEach(name => {
    const button = document.createElement('button');

    button.type = 'button';

    button.className =
      'cat-button folder-button' +
      (selectedFolder === name ? ' active' : '');

    button.textContent = name;

    button.setAttribute(
      'aria-pressed',
      String(selectedFolder === name)
    );

    // ボタンを押したときの処理
    button.addEventListener('click', () => {
      selectedFolder = name;

      renderFolders();
      render();
    });

    folderList.append(button);
  });
}


// 教科フォルダを追加する
addFolderButton.addEventListener('click', () => {
  const name = prompt(
    '追加する教科名を入力してください。'
  );

  if (name === null) return;

  const trimmed = name.trim();

  if (!trimmed) return;

  if (folders.includes(trimmed)) {
    alert('その教科フォルダはすでにあります。');
    return;
  }

  folders.push(trimmed);
  selectedFolder = trimmed;

  saveFolders();
  renderSubjectOptions();

  subjectSelect.value = trimmed;

  renderFolders();
  render();
});


// ToDoを追加する
form.addEventListener('submit', event => {
  event.preventDefault();

  const todoText = input.value.trim();

  if (!todoText) return;

  todos.push({
    id: (
      crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now() + Math.random())
    ),

    text: todoText,
    completed: false,
    subject: subjectSelect.value || 'その他',
    dueDate: dueDateInput.value
  });

  // 入力欄を空にする
  input.value = '';
  dueDateInput.value = '';

  saveAndRender();

  input.focus();
});


// 日付を見やすい形に変換する
function formatDate(dateString) {
  if (!dateString) return '';

  const date = new Date(
    dateString + 'T00:00:00'
  );

  return new Intl.DateTimeFormat('ja-JP', {
    month: 'numeric',
    day: 'numeric'
  }).format(date);
}


// ToDo一覧を表示する
function render() {
  list.replaceChildren();

  // 選択中の教科に合うToDoだけを取り出す
  const visibleTodos = todos.filter(todo =>
    selectedFolder === 'すべて' ||
    todo.subject === selectedFolder
  );

  visibleTodos.forEach(todo => {
    const item = document.createElement('li');

    item.className =
      'todo-item' +
      (todo.completed ? ' completed' : '');

    // 完了チェックボックス
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;

      saveAndRender();
    });


    // ToDoの内容
    const content = document.createElement('div');

    content.className = 'todo-content';

    const text = document.createElement('span');

    text.className = 'todo-text';
    text.textContent = todo.text;

    content.append(text);


    // 教科名と期限を表示する
    const meta = document.createElement('div');

    meta.className = 'todo-meta';

    const subject = document.createElement('span');

    subject.className = 'todo-subject';
    subject.textContent = '📁 ' + (todo.subject || 'その他');

    meta.append(subject);

    if (todo.dueDate) {
      const due = document.createElement('span');

      due.className = 'due-date';
      due.textContent = '期限 ' + formatDate(todo.dueDate);

      meta.append(due);
    }

    content.append(meta);


    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'cat-button delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(
        entry => entry.id !== todo.id
      );

      saveAndRender();
    });


    // 一つのToDoとしてまとめる
    item.append(
      check,
      content,
      deleteButton
    );

    list.append(item);
  });

  // ToDoがない場合のメッセージ
  emptyMessage.hidden = visibleTodos.length > 0;
}



