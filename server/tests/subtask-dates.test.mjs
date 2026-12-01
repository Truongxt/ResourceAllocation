// Ràng buộc thời gian giữa công việc cha và công việc con
//
// Công việc con không thể có ngày bắt đầu sớm hơn hoặc hạn chót muộn hơn công việc cha.
// Ngược lại, khi dời/thu hẹp lịch công việc cha, các công việc con hiện có phải vẫn nằm gọn bên trong.

import { call, ok, section as S, summary } from './helpers.mjs';

const TOK = {};
let projectId;
let parentId;
let validSubId;
let outsideTaskId;

S('Subtask dates: chuẩn bị dự án & công việc cha');
{
  const pm = await call('POST', '/auth/login', { body: { email: 'pm@rao.com', password: 'password123' } });
  TOK.pm = pm.data?.token;
  ok(!!TOK.pm, 'Đăng nhập PM thành công');

  const proj = await call('POST', '/projects', {
    token: TOK.pm,
    body: {
      name: `Dự án Subtask Dates ${Date.now()}`,
      startDate: '2026-11-01',
      endDate: '2027-03-01',
    },
  });
  projectId = proj.data?.project?._id;
  ok(!!projectId, 'Tạo được dự án');

  const parent = await call('POST', '/tasks', {
    token: TOK.pm,
    body: {
      title: 'Phân tích yêu cầu',
      project: projectId,
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2026-12-25T00:00:00.000Z',
      estimatedHours: 8,
    },
  });
  parentId = parent.data?.task?._id;
  ok(!!parentId, 'Tạo được công việc cha (01/12/2026 → 25/12/2026)');
}

S('POST /tasks/:id/subtasks & POST /tasks kiểm tra khung thời gian cha');
{
  const lateSub = await call('POST', `/tasks/${parentId}/subtasks`, {
    token: TOK.pm,
    body: {
      title: 'Interview khách hàng muộn',
      startDate: '2027-01-21T00:00:00.000Z',
      endDate: '2027-01-22T00:00:00.000Z',
    },
  });
  ok(lateSub.status === 400, 'Chặn tạo việc con vượt quá hạn chót cha (21/01/2027)', `status=${lateSub.status}`);

  const earlySub = await call('POST', `/tasks/${parentId}/subtasks`, {
    token: TOK.pm,
    body: {
      title: 'Việc con bắt đầu quá sớm',
      startDate: '2026-11-20T00:00:00.000Z',
      endDate: '2026-12-10T00:00:00.000Z',
    },
  });
  ok(earlySub.status === 400, 'Chặn tạo việc con sớm hơn ngày bắt đầu cha', `status=${earlySub.status}`);

  const viaCreateTask = await call('POST', '/tasks', {
    token: TOK.pm,
    body: {
      title: 'Tạo việc con qua POST /tasks vượt hạn',
      project: projectId,
      parentTask: parentId,
      startDate: '2026-12-10T00:00:00.000Z',
      endDate: '2027-01-05T00:00:00.000Z',
    },
  });
  ok(viaCreateTask.status === 400, 'POST /tasks với parentTask cũng chặn vượt hạn cha', `status=${viaCreateTask.status}`);

  const validSub = await call('POST', `/tasks/${parentId}/subtasks`, {
    token: TOK.pm,
    body: {
      title: 'Interview khách hàng hợp lệ',
      startDate: '2026-12-10T00:00:00.000Z',
      endDate: '2026-12-20T00:00:00.000Z',
    },
  });
  ok(validSub.status === 201, 'Cho phép tạo việc con nằm trong khung thời gian cha', `status=${validSub.status}`);
  validSubId = validSub.data?.subtask?._id;
}

S('PUT /tasks/:id & PATCH /deadline kiểm tra hai chiều cha-con');
{
  const extendChildPut = await call('PUT', `/tasks/${validSubId}`, {
    token: TOK.pm,
    body: {
      startDate: '2027-01-21T00:00:00.000Z',
      endDate: '2027-01-22T00:00:00.000Z',
    },
  });
  ok(extendChildPut.status === 400, 'Chặn PUT /tasks/:id đẩy việc con ra ngoài hạn cha', `status=${extendChildPut.status}`);

  const extendChildDeadline = await call('PATCH', `/tasks/${validSubId}/deadline`, {
    token: TOK.pm,
    body: { newEndDate: '2027-01-22T00:00:00.000Z', reason: 'Xin gia hạn quá cha' },
  });
  ok(extendChildDeadline.status === 400, 'Chặn PATCH /deadline gia hạn việc con vượt quá cha', `status=${extendChildDeadline.status}`);

  const shrinkParentPut = await call('PUT', `/tasks/${parentId}`, {
    token: TOK.pm,
    body: {
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2026-12-15T00:00:00.000Z',
    },
  });
  ok(shrinkParentPut.status === 400, 'Chặn thu hẹp hạn cha sớm hơn hạn việc con (20/12)', `status=${shrinkParentPut.status}`);

  const shrinkParentDeadline = await call('PATCH', `/tasks/${parentId}/deadline`, {
    token: TOK.pm,
    body: { newEndDate: '2026-12-15T00:00:00.000Z', reason: 'Thu ngắn hạn cha' },
  });
  ok(shrinkParentDeadline.status === 400, 'Chặn PATCH /deadline kéo hạn cha sớm hơn việc con', `status=${shrinkParentDeadline.status}`);
}

S('PATCH /demote-to-subtask chặn hạ cấp việc vượt khung thời gian cha');
{
  const outside = await call('POST', '/tasks', {
    token: TOK.pm,
    body: {
      title: 'Việc độc lập ở tháng 1',
      project: projectId,
      startDate: '2027-01-10T00:00:00.000Z',
      endDate: '2027-01-20T00:00:00.000Z',
    },
  });
  outsideTaskId = outside.data?.task?._id;
  ok(!!outsideTaskId, 'Tạo được việc độc lập ngoài khung cha');

  const demote = await call('PATCH', `/tasks/${outsideTaskId}/demote-to-subtask`, {
    token: TOK.pm,
    body: { targetParentTaskId: parentId },
  });
  ok(demote.status === 400, 'Chặn chuyển việc ngoài khung thành việc con', `status=${demote.status}`);
}

summary('subtask-dates');
