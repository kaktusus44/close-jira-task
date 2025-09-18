import axios from 'axios';

const token = 'Bearer asdasdasd';

const jql = 'project = EWE AND status in ("In Progress") AND issuetype in ("Epic") AND createdDate < "2024/01/01 0:00" ORDER BY status DESC, created DESC, key ASC'; // пример JQL
const maxResults = 62; // можно увеличить до нужного количества

// Функция задержки
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function closeIssues() {
  try {
    const response = await axios.get('https://jira.ru/rest/api/2/search', {
      headers: { Authorization: token },
      params: {
        jql,
        maxResults,
        fields: ['key'],
      },
    });

    const issues = response.data.issues;
    console.log(`Найдено задач: ${issues.length}`);

    for (const issue of issues) {
      const issueKey = issue.key;
      try {
        await axios.post(
          `https://jira.ru/rest/api/2/issue/${issueKey}/transitions`,
          { transition: { id: '21' } }, // ID перехода "Закрыть"
          {
            headers: {
              Authorization: token,
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(`✅ Задача ${issueKey} успешно обработана`);
      } catch (err) {
        console.error(`❌ Ошибка при закрытии ${issueKey}:`, err.response?.data || err);
      }

      await delay(1000); // задержка 1 секунда
    }
  } catch (error) {
    console.error('Ошибка при получении задач по JQL:', error.response?.data || error);
  }
}

closeIssues();
